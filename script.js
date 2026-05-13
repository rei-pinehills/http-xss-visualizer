let currentStep = 1;

const payload = "<script>alert('XSS')</script>";
const safePayload = "&lt;script&gt;alert('XSS')&lt;/script&gt;";
const steps = {
  1: {
    title: "Step 1: Browser sends HTTP Request",
    content: (safe) => `
    <div class="result-title ${safe ? "safe" : "danger"}">📤 HTTP Request</div>
    <div class="explanation">The user searches for something. The input is placed directly into the URL.</div>
    <div class="code-box ${safe ? "" : "danger"}">GET / search?q=${safe ? safePayload : payload} HTTP/1.1
    Host: vulnerable-site.com
    User-Agent: Mozilla/5.0
    Cookie: session=abc123xyz</div>
      <div class="explanation">${safe ? "✅ Safe: input is URL-encoded before sending." : "⚠️ The malicious script is inside the URL parameter."}</div>
      `
  },
  2: {
    title: "Step 2: Server processes the request",
    content: (safe) => `
    <div class="result-title ${safe ? "safe" : "danger"}">🖥️ Server Processing</div>
    <div class="explanation">The server receives the request and builds an HTML response.</div>
    <div class="code-box ${safe ? "" : "danger"}">${safe ? `// Safe server code (PHP)
    $query = htmlspecialchars($_GET['q']);
    echo "Results for: " . $query;`
        : `// Vurnerable server code (PHP)
    $query = $_GET['q'];
    echo "Results for: " . $query;`}
    </div >
  <div class="explanation">${safe ? "✅ htmlspecialchars() converts < to &lt; - script cannot execute." : "⚠️ No sanitization! The script is passed directly into the HTML."}</div>
`
  },
  3: {
    title: "Step 3:Server sends HTTP Response",
    content: (safe) => `
    <div class="result-title ${safe ? "safe" : "danger"}">📤 HTTP Response</div>
    <div class="explanation">The server returns HTML. This is what arrives in the browser.</div>
    <div class="code-box ${safe ? "" : "danger"}">HTTP/1.1 200 OK
    Content-Type: text/html
    &lt;html&gt;
    &lt;body&gt;
    Result for: ${safe ? safePayload : payload}
    &lt;/body&gt;
    &lt;/html&gt;</div>
      <div class="explanation">${safe ? "✅ The script tags are escaped - browser sees them as text." : "⚠️ The script is inside the HTML. Browser will execute it!"}</div>
      `
  },
  4: {
    title: "Step 4: Browser renders the page",
    content: (safe) => `
    <div class="result-title ${safe ? "safe" : "danger"}">🌐 Browser Renders</div>
    <div class="explanation">The browser parses the HTML and executes any scripts it finds.</div>
    <div class="explanation">${safe ? "✅ Browser sees &lt;script&gt; as plain text - no execution." : "⚠️ Browser sees a real script tag and executes it!"}</div>
    <div class="output-box ${safe ? "output-safe" : "output-vulnerable"}" id="browser-output"></div>
      `
  },
};
function showStep(num) {
  currentStep = num;
  const safe = document.getElementById("safe-mode").checked;

  document.querySelectorAll(".step").forEach(s => s.classList.remove("active"));
  document.getElementById("step-" + num).classList.add("active");

  document.getElementById("result-area").classList.remove("hidden");
  document.getElementById("result-box").innerHTML = steps[num].content(safe);

  if (num === 4) {
    const output = document.getElementById("browser-output");
    if (safe) {
      output.textContent = "Rendered: Results for: " + payload;
    } else {
      output.innerHTML = "Rendered: Results for:" + payload;
    }
  }
} 