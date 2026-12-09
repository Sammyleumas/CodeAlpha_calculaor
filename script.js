const expressionDisplay = document.getElementById("expression");
const resultDisplay = document.getElementById("result");
const keypad = document.getElementById("keypad");
let expression = "",
  justCalculated = false;
const operators = ["+", "−", "×", "÷"];
function formatNumber(n) {
  if (!Number.isFinite(n)) throw Error("Math error");
  const v = Number.parseFloat(n.toPrecision(12));
  return Object.is(v, -0) ? "0" : String(v);
}
// A small arithmetic parser is used instead of eval() for safer expression handling.
function calculate(source) {
  const s = source
    .replaceAll("×", "*")
    .replaceAll("÷", "/")
    .replaceAll("−", "-")
    .replace(/\s+/g, "");
  let i = 0;
  function expr() {
    let v = term();
    while (s[i] === "+" || s[i] === "-") {
      const op = s[i++],
        r = term();
      v = op === "+" ? v + r : v - r;
    }
    return v;
  }
  function term() {
    let v = factor();
    while (s[i] === "*" || s[i] === "/") {
      const op = s[i++],
        r = factor();
      if (op === "/" && r === 0) throw Error("Cannot divide by zero");
      v = op === "*" ? v * r : v / r;
    }
    return v;
  }
  function factor() {
    if (s[i] === "+") {
      i++;
      return factor();
    }
    if (s[i] === "-") {
      i++;
      return -factor();
    }
    if (s[i] === "(") {
      i++;
      const v = expr();
      if (s[i] !== ")") throw Error("Missing )");
      i++;
      return v;
    }
    const start = i;
    let dots = 0;
    while (i < s.length && /[0-9.]/.test(s[i])) {
      if (s[i] === "." && ++dots > 1) throw Error("Invalid decimal");
      i++;
    }
    if (start === i || s.slice(start, i) === ".")
      throw Error("Incomplete expression");
    return Number(s.slice(start, i));
  }
  if (!s) return 0;
  const answer = expr();
  if (i !== s.length) throw Error("Incomplete expression");
  return answer;
}
function update() {
  expressionDisplay.textContent = expression || "0";
  if (!expression) {
    resultDisplay.textContent = "0";
    return;
  }
  try {
    resultDisplay.textContent = formatNumber(calculate(expression));
  } catch {
    resultDisplay.textContent = "—";
  }
  expressionDisplay.scrollLeft = expressionDisplay.scrollWidth;
}
function clearAll() {
  expression = "";
  justCalculated = false;
  update();
}
function append(value) {
  const digit = /^[0-9]$/.test(value);
  if (justCalculated && (digit || value === "." || value === "("))
    expression = "";
  justCalculated = false;
  if (digit) {
    if (expression.endsWith(")")) expression += "×";
    expression += value;
  } else if (value === ".") {
    const current = expression.split(/[+−×÷()]/).pop();
    if (current.includes(".")) return;
    if (
      !current ||
      operators.includes(expression.slice(-1)) ||
      expression.endsWith("(")
    )
      expression += "0";
    expression += ".";
  } else if (value === "(") {
    if (/[0-9)]$/.test(expression)) expression += "×";
    expression += "(";
  } else if (value === ")") {
    const opens = (expression.match(/\(/g) || []).length,
      closes = (expression.match(/\)/g) || []).length;
    if (
      opens > closes &&
      expression &&
      !operators.includes(expression.slice(-1)) &&
      !expression.endsWith("(")
    )
      expression += ")";
  } else if (operators.includes(value)) {
    if (!expression && value !== "−") return;
    if (operators.includes(expression.slice(-1))) {
      if (value === "−" && expression.slice(-1) !== "−") expression += value;
      else expression = expression.slice(0, -1) + value;
    } else if (expression.endsWith("(")) {
      if (value === "−") expression += value;
      else return;
    } else expression += value;
  }
  update();
}
function removeLast() {
  expression = expression.slice(0, -1);
  justCalculated = false;
  update();
}
function calculateResult() {
  if (!expression) return;
  try {
    expression = formatNumber(calculate(expression));
    justCalculated = true;
    update();
  } catch (e) {
    resultDisplay.textContent =
      e.message === "Cannot divide by zero"
        ? "Cannot divide by 0"
        : "Invalid input";
  }
}
function sign() {
  if (!expression) {
    expression = "−";
  } else if (/[0-9.]$/.test(expression)) {
    const m = expression.match(/(\d*\.?\d+)$/);
    if (m) {
      const before = expression.slice(0, m.index),
        num = m[0];
      expression =
        before.endsWith("−") &&
        (before.length === 1 ||
          operators.includes(before.slice(-2, -1)) ||
          before.endsWith("(−"))
          ? before.slice(0, -1) + num
          : before + "−" + num;
    }
  }
  justCalculated = false;
  update();
}
function action(a) {
  if (a === "clear") clearAll();
  if (a === "delete") removeLast();
  if (a === "equals") calculateResult();
  if (a === "sign") sign();
}
keypad.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.action) action(b.dataset.action);
  else if (b.dataset.value) append(b.dataset.value);
});
document.addEventListener("keydown", (e) => {
  if (/^[0-9.]$/.test(e.key)) append(e.key);
  else if (e.key === "+") append("+");
  else if (e.key === "-") append("−");
  else if (e.key === "*") append("×");
  else if (e.key === "/") {
    e.preventDefault();
    append("÷");
  } else if (e.key === "(" || e.key === ")") append(e.key);
  else if (e.key === "Enter" || e.key === "=") {
    e.preventDefault();
    calculateResult();
  } else if (e.key === "Backspace") removeLast();
  else if (e.key === "Escape" || e.key === "Delete") clearAll();
});
update();
