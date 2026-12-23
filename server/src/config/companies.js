// Practice profiles only, not official company processes. criteria: name -> weight (total 100)
const profile = (name, type, style, topics, level, criteria, passMark) =>
  ({ name, type, style, topics, level, criteria, passMark });

module.exports = {
  google: profile("Google", "Product", "Open-ended problems. Probe trade-offs, complexity and edge cases.",
    "data structures, algorithms, system design", 3, { "Problem solving": 40, "Technical depth": 35, Communication: 25 }, 7.5),
  amazon: profile("Amazon", "Product", "Mix technical questions with situations about ownership and customers; ask for real examples.",
    "data structures, scalable design, behavioural situations", 2, { "Ownership and customer focus": 35, "Problem solving": 35, "Technical depth": 30 }, 7),
  microsoft: profile("Microsoft", "Product", "Collaborative; build on the candidate's answer and ask how they would improve it.",
    "coding concepts, object-oriented design, system design", 2, { "Problem solving": 35, "Design thinking": 35, Communication: 30 }, 7),
  tcs: profile("TCS", "Service", "Direct, clear questions on fundamentals, plus projects and willingness to learn.",
    "programming basics, OOP, DBMS, SQL, final-year project, HR", 1, { Fundamentals: 50, Communication: 30, "Learning attitude": 20 }, 6),
  infosys: profile("Infosys", "Service", "Fundamentals and simple logic, with teamwork and adaptability questions.",
    "programming basics, DBMS, software development life cycle, logic, HR", 1, { Fundamentals: 45, "Logical thinking": 30, Communication: 25 }, 6),
  startup: profile("Startup", "Startup", "Practical scenarios: shipping, debugging and the candidate's own projects.",
    "projects, debugging, APIs, deployment", 2, { "Practical problem solving": 45, "Project experience": 35, Communication: 20 }, 6.5),
};
