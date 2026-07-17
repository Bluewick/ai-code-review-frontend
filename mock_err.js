// JavaScript Linter Test Sandbox

// 1. Standard Violation (using 'var') & Unused Variable
var apiKey = "secret-12345";
const unusedConfig = { debug: true };

// 2. Syntax/Runtime Error (Duplicate keys in an object)
const userSession = {
  id: "usr_99",
  role: "admin",
  id: "usr_duplicate" 
};

function checkAccess(user) {
  // 3. Standard Violation (using loose comparison '==' instead of '===')
  if (user.role == "admin") {
    console.log("Access granted!");
  }

  // 4. Security Warning (dangerous use of eval)
  const codeToRun = "console.log('Dynamic execution')";
  eval(codeToRun);

  // 5. Syntax/Runtime Error (Unreachable code after return)
  return true;
  console.log("This message will never print.");
}

checkAccess(userSession);