import UsersDao from "./dao";
import EnrollmentsDao from "../Enrollments/dao";
import db from "../Database" // TODO: See if you have to remove this later

export default function UserRoutes(app) {
    const dao = UsersDao();
    const enrollmentsDao = EnrollmentsDao(db);

    const isFaculty = (req) => {
        const currentUser = req.session["currentUser"];
        return !!currentUser && (currentUser.role === "FACULTY" || currentUser.role === "ADMIN");
    };

    const signup = async (req, res) => {
        const existing = await dao.findUserByUsername(req.body.username);
        if (existing) {
            res.status(400).json({ message: "Username already taken" });
            return;
        }
        const currentUser = await dao.createUser(req.body);
        req.session["currentUser"] = currentUser;
        res.json(currentUser);
    };

    const signin = async (req, res) => {
        const { username, password } = req.body;
        const currentUser = await dao.findUserByCredentials(username, password);
        if (!currentUser) {
            res.status(401).json({ message: "Unable to login. Try again later." });
            return;
        }
        req.session["currentUser"] = currentUser;
        res.json(currentUser);
    };

    const updateUser = async (req, res) => {
        const { userId } = req.params;
        const userUpdates = req.body;
        await dao.updateUser(userId, userUpdates);
        const currentUser = req.session["currentUser"];
        if (currentUser && currentUser._id === userId) {
            req.session["currentUser"] = {
                ...currentUser, ...userUpdates
            };
        }
        res.json(currentUser);
    };

    const findUsersForCourse = async (req, res) => {
        res.json(await dao.findUsersForCourse(req.params.courseId));
    };

    const createUserForCourse = async (req, res) => {
        if (!isFaculty(req)) {
            res.sendStatus(403);
            return;
        }
        const newUser = await dao.createUser(req.body);
        await enrollmentsDao.enrollUserInCourse(newUser._id, req.params.courseId);
        res.json(newUser);
    };

    // old version of deleteUser

    // const deleteUser = async (req, res) => {
    //     if (!isFaculty(req)) {
    //         res.sendStatus(403);
    //         return;
    //     }
    //     await dao.deleteUser(req.params.userId);
    //     res.sendStatus(200);
    // };

    const deleteUser = async (req, res) => {
        const status = await dao.deleteUser(req.params.userId);
        res.json(status);
    };

    const signout = async (req, res) => {
        req.session.destroy();
        res.sendStatus(200);
    };

    const profile = async (req, res) => {
        const currentUser = req.session["currentUser"];
        if (!currentUser) {
            res.sendStatus(401);
            return;
        }
        res.json(currentUser);
    };

    const findAllUsers = async (req, res) => {
        const { role, name } = req.query;
        if (role) {
            const users = await dao.findUsersByRole(role);
            res.json(users);
            return;
        }
        if (name) {
            const users = await dao.findUsersByPartialName(name);
            res.json(users);
            return;
        }
        const users = await dao.findAllUsers();
        res.json(users);
    };

    const findUserById = async (req, res) => {
        const user = await dao.findUserById(req.params.userId);
        res.json(user);
    };

    const createUser = async (req, res) => {
        const user = await dao.createUser(req.body);
        res.json(user);
    };

    app.get("/api/users", findAllUsers);
    app.post("/api/users", createUser);
    app.post("/api/users/signup", signup);
    app.get("/api/users/:userId", findUserById);
    app.put("/api/users/:userId", updateUser);
    app.post("/api/users/signin", signin);
    app.post("/api/users/signout", signout);
    app.get("/api/users/profile", profile);
    app.delete("/api/users/:userId", deleteUser);
    app.get("/api/courses/:courseId/users", findUsersForCourse);
    app.post("/api/courses/:courseId/users", createUserForCourse);
}
