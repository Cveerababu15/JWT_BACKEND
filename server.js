const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const app = express();

app.use(cors({ origin: "*" }));
app.use(bodyParser.json());
app.use(express.urlencoded({ extended: true }));

const JWT_SECRET = "mysecretkey";

const portalUsers = {
  prasad: {
    id: 1,
    username: "prasad",
    password: "svpcet@123",
    role: "faculty",
  },
  veerababu: {
    id: 2,
    username: "veerababu",
    password: "veera@123",
    role: "student",
  },
};

// Middleware to check faculty access
const authenticationFaculty = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).send("Unauthorized User");
  }

  const token = authHeader.split(" ")[1];

  const payload = jwt.verify(token, JWT_SECRET);
  console.log(payload)
  if (payload.role !== "faculty") {
    return res.status(401).send("Unauthorized User");
  }
  next();
};

app.post("/login", (req, res) => {
  let { username, password } = req.body;
  let user = portalUsers[username];

  if (!user) {
    return res.status(401).send("Invalid Credentials");
  }

  if (user.password === password) {
    const userPayload = {
      id: user.id,
      role: user.role,
    };

    const token = jwt.sign(userPayload, JWT_SECRET, { expiresIn: "2h" });

    res.status(200).json({
      message: "Login Successfull",
      token,
    });
  } else {
    res.status(401).send("Invalid Credentials");
  }
});

app.get("/anyone"  ,(req, res) => {
  res.send("Anyone Can Access This API");
});

app.get("/students_attendance", authenticationFaculty, (req, res) => {
  const students = {
    name: "krishna",
    attendance: "85%",
  };
  res
    .status(200)
    .send({ data: students, message: "Only faculty can see Attendance !" });
});

app.get("/", (req, res) => {
  res.send("Hello Babu");
});

app.listen(3001, () => console.log("Server started on port 3001"));
