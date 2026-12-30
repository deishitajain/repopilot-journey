import { expect, test } from "vitest";
import { lookUp } from "@/lib/lookup";
import { guideTo, lines } from "./project";

const SHOP = {
  "package.json": JSON.stringify({
    main: "server.js",
    dependencies: { express: "4", mongoose: "8" },
  }),
  "server.js": `const express = require("express");
const app = express();
app.use(express.json());
app.use("/api/users", require("./routes/users"));
app.listen(3000);
`,
  "routes/users.js": `const express = require("express");
const router = express.Router();
const { register } = require("../controllers/users");
router.post("/", register);
module.exports = router;
`,
  "controllers/users.js": `const bcrypt = require("bcryptjs");
const User = require("../models/user");
const register = async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    res.status(400);
    throw new Error("Please fill in everything");
  }
  const taken = await User.findOne({ email });
  if (taken) throw new Error("User already exists");
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
  res.status(201).json({ id: user.id, name: user.name });
};
module.exports = { register };
`,
  "models/user.js": `const mongoose = require("mongoose");
const userSchema = new mongoose.Schema({ name: String, email: String, password: String });
module.exports = mongoose.model("User", userSchema);
`,
};

test("a server: where it begins, its addresses and what they do", async () => {
  const guide = await guideTo(SHOP);
  expect(guide.entry?.path).toBe("server.js");
  expect(guide.works.join(" ")).toContain("`User`");

  const visit = guide.traces.find((t) => t.label === "Someone sends data to /api/users");
  const steps = lines(visit!.steps).map((s) => s.trim());
  expect(steps).toContain("Reads `name`, `email` and `password` from what the visitor sent.");
  expect(steps).toContain("If `name`, `email` or `password` is empty:");
  expect(steps).toContain("Looks up one `User` in the database by `email`, as `taken`.");
  expect(steps.at(-1)).toContain("Answers with `id` and `name`");
});

test("the route starts at the entry and explains every stop", async () => {
  const { journey } = await guideTo(SHOP);
  expect(journey[0]!.file).toBe("server.js");
  expect(new Set(journey.map((s) => s.file)).size).toBe(journey.length);
  for (const stop of journey) expect(stop.reason.length + stop.why.length).toBeGreaterThan(20);
});

test("the same code always gives the same guide", async () => {
  const [a, b] = [await guideTo(SHOP), await guideTo(SHOP)];
  expect({ ...a, analyzedAt: "" }).toEqual({ ...b, analyzedAt: "" });
});

test("a Flask app: addresses and tables", async () => {
  const guide = await guideTo({
    "app.py": `from flask import Flask, request, redirect, render_template
from models import db, Note
app = Flask(__name__)

@app.route("/notes", methods=["GET", "POST"])
def notes():
    if request.method == "POST":
        db.session.add(Note(text=request.form["text"]))
        db.session.commit()
        return redirect("/notes")
    return render_template("notes.html", notes=Note.query.all())

if __name__ == "__main__":
    app.run()
`,
    "models.py": `from flask_sqlalchemy import SQLAlchemy
db = SQLAlchemy()

class Note(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    text = db.Column(db.String(200))
`,
  });
  expect(guide.entry?.path).toBe("app.py");
  const text = JSON.stringify([guide.traces, guide.works, guide.journey]);
  expect(text).toContain("/notes");
  expect(text).toContain("If a form was sent");
  expect(text).toContain("`Note`");
});

test("a project with nothing to read still gives a guide", async () => {
  const guide = await guideTo({ "README.md": "# Notes" });
  expect(guide.entry).toBeUndefined();
  expect(guide.journey).toEqual([]);
});

test("broken code does not stop the guide", async () => {
  const guide = await guideTo({
    "index.js": "function ( { const = ;\n",
    "main.py": "def f(:\n  return\n",
  });
  expect(guide.counts.source).toBe(2);
});

test("looking up a name puts the closest first", async () => {
  const { names } = await guideTo(SHOP);
  expect(lookUp(names, "register")[0]!.name).toBe("register");
  expect(lookUp(names, "register()")[0]!.name).toBe("register");
  expect(lookUp(names, "nothing-like-this")).toEqual([]);
});
