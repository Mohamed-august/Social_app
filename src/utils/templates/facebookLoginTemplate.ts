export interface FacebookLoginTemplateOptions {
    appName?: string | undefined;
    title?: string | undefined;
    facebookAppId?: string | undefined;
    redirectUri?: string | undefined;
    apiEndpoint?: string | undefined;
    loginEndpoint?: string | undefined;
}

const escapeHtml = (value: string): string =>
    value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

const safeJson = (value: string): string =>
    JSON.stringify(value).replace(/</g, "\\u003c");

export const facebookLoginTemplate = ({
    appName = "Saraha App",
    title = "Log in to your account",
    facebookAppId = "",
    redirectUri = "",
    apiEndpoint = "/users/login/facebook",
    loginEndpoint = "/users/login",
}: FacebookLoginTemplateOptions = {}): string => {
    const safeAppName = escapeHtml(appName);
    const safeTitle = escapeHtml(title);
    const year = new Date().getFullYear();

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${safeTitle} | ${safeAppName}</title>
    <style>
        * {
            box-sizing: border-box;
        }
        body {
            margin: 0;
            padding: 24px 16px;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            background-color: #f0f2f5;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            color: #1c1e21;
        }
        .card {
            width: 100%;
            max-width: 420px;
            background-color: #ffffff;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
        }
        .header {
            background-color: #1877f2;
            padding: 28px 24px;
            text-align: center;
            color: #ffffff;
        }
        .header h1 {
            margin: 0;
            font-size: 24px;
            font-weight: 700;
            letter-spacing: 0.4px;
        }
        .header p {
            margin: 6px 0 0;
            font-size: 14px;
            opacity: 0.92;
        }
        .body {
            padding: 28px 24px 24px;
        }
        .field {
            margin-bottom: 14px;
        }
        .field label {
            display: block;
            margin-bottom: 6px;
            font-size: 13px;
            font-weight: 600;
            color: #4b5563;
        }
        .field input {
            width: 100%;
            padding: 12px 14px;
            font-size: 15px;
            border: 1px solid #dddfe2;
            border-radius: 8px;
            outline: none;
            transition: border-color 0.15s, box-shadow 0.15s;
        }
        .field input:focus {
            border-color: #1877f2;
            box-shadow: 0 0 0 3px rgba(24, 119, 242, 0.15);
        }
        .btn {
            width: 100%;
            border: none;
            border-radius: 8px;
            padding: 12px 16px;
            font-size: 15px;
            font-weight: 600;
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            transition: background-color 0.15s, opacity 0.15s;
        }
        .btn:disabled {
            opacity: 0.65;
            cursor: not-allowed;
        }
        .btn-primary {
            background-color: #4f46e5;
            color: #ffffff;
            margin-top: 4px;
        }
        .btn-primary:hover:not(:disabled) {
            background-color: #4338ca;
        }
        .divider {
            display: flex;
            align-items: center;
            text-align: center;
            margin: 20px 0;
            color: #6b7280;
            font-size: 13px;
        }
        .divider::before,
        .divider::after {
            content: "";
            flex: 1;
            border-bottom: 1px solid #e5e7eb;
        }
        .divider span {
            padding: 0 12px;
        }
        .btn-facebook {
            background-color: #1877f2;
            color: #ffffff;
        }
        .btn-facebook:hover:not(:disabled) {
            background-color: #166fe5;
        }
        .token-toggle {
            margin-top: 12px;
            text-align: center;
        }
        .token-toggle button {
            background: none;
            border: none;
            color: #1877f2;
            font-size: 13px;
            cursor: pointer;
            padding: 4px;
            text-decoration: underline;
        }
        .token-box {
            display: none;
            margin-top: 12px;
            padding: 14px;
            background-color: #f9fafb;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
        }
        .token-box.open {
            display: block;
        }
        .status {
            display: none;
            margin-top: 16px;
            padding: 12px 14px;
            border-radius: 8px;
            font-size: 13px;
            line-height: 1.5;
            word-break: break-word;
        }
        .status.error {
            display: block;
            background-color: #fef2f2;
            border: 1px solid #fecaca;
            color: #991b1b;
        }
        .status.success {
            display: block;
            background-color: #ecfdf5;
            border: 1px solid #a7f3d0;
            color: #065f46;
        }
        .status.info {
            display: block;
            background-color: #eff6ff;
            border: 1px solid #bfdbfe;
            color: #1e40af;
        }
        .footer {
            background-color: #f9fafb;
            padding: 16px 24px;
            border-top: 1px solid #e5e7eb;
            text-align: center;
            color: #9ca3af;
            font-size: 12px;
        }
    </style>
</head>
<body>
    <main class="card">
        <header class="header">
            <h1>${safeAppName}</h1>
            <p>${safeTitle}</p>
        </header>

        <section class="body">
            <form id="login-form">
                <div class="field">
                    <label for="identifier">Email or Username</label>
                    <input id="identifier" name="identifier" type="text" placeholder="you@example.com" autocomplete="username" required>
                </div>
                <div class="field">
                    <label for="password">Password</label>
                    <input id="password" name="password" type="password" placeholder="Enter your password" autocomplete="current-password" required>
                </div>
                <button id="login-submit" type="submit" class="btn btn-primary">Log In</button>
            </form>

            <div class="divider"><span>or</span></div>

            <button id="fb-login-btn" type="button" class="btn btn-facebook">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M22.675 0H1.325C.593 0 0 .593 0 1.325v21.351C0 23.407.593 24 1.325 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116c.73 0 1.323-.593 1.323-1.325V1.325C24 .593 23.407 0 22.675 0z"/>
                </svg>
                Continue with Facebook
            </button>

            <div class="token-toggle">
                <button id="toggle-token-box" type="button">Have a Facebook access token?</button>
            </div>

            <div id="token-box" class="token-box">
                <div class="field">
                    <label for="fb-access-token">Facebook Access Token</label>
                    <input id="fb-access-token" type="text" placeholder="Paste Facebook user access token">
                </div>
                <button id="fb-token-submit" type="button" class="btn btn-facebook">Verify Facebook Token</button>
            </div>

            <div id="status" class="status" role="status" aria-live="polite"></div>
        </section>

        <footer class="footer">
            &copy; ${year} ${safeAppName}. All rights reserved.
        </footer>
    </main>

    <script>
        (function () {
            const config = {
                facebookAppId: ${safeJson(facebookAppId)},
                redirectUri: ${safeJson(redirectUri)},
                apiEndpoint: ${safeJson(apiEndpoint)},
                loginEndpoint: ${safeJson(loginEndpoint)}
            };

            const statusEl = document.getElementById("status");
            const loginForm = document.getElementById("login-form");
            const fbButton = document.getElementById("fb-login-btn");
            const toggleTokenBtn = document.getElementById("toggle-token-box");
            const tokenBox = document.getElementById("token-box");
            const tokenInput = document.getElementById("fb-access-token");
            const tokenSubmitBtn = document.getElementById("fb-token-submit");

            function showStatus(type, message) {
                statusEl.className = "status " + type;
                statusEl.textContent = message;
            }

            async function postJson(url, payload) {
                const res = await fetch(url, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload)
                });
                const data = await res.json().catch(function () { return {}; });
                if (!res.ok) {
                    throw new Error(data.msg || data.message || "Request failed");
                }
                return data;
            }

            async function authenticateWithFacebookToken(accessToken) {
                showStatus("info", "Verifying Facebook session...");
                try {
                    const result = await postJson(config.apiEndpoint, { accessToken: accessToken });
                    const tokens = result.data || result;
                    showStatus("success", "Logged in with Facebook. Access token received: " + (tokens.accessToken ? "yes" : "check response"));
                } catch (err) {
                    showStatus("error", err.message || "Facebook login failed");
                }
            }

            loginForm.addEventListener("submit", async function (event) {
                event.preventDefault();
                const identifier = document.getElementById("identifier").value.trim();
                const password = document.getElementById("password").value;

                showStatus("info", "Signing in...");
                try {
                    const result = await postJson(config.loginEndpoint, { identifier: identifier, password: password });
                    const tokens = result.data || result;
                    showStatus("success", "Login successful. Access token received: " + (tokens.accessToken ? "yes" : "check response"));
                } catch (err) {
                    showStatus("error", err.message || "Invalid credentials");
                }
            });

            fbButton.addEventListener("click", function () {
                if (!config.facebookAppId) {
                    tokenBox.classList.add("open");
                    showStatus("info", "FACEBOOK_APP_ID is not set. Configure it in env or paste a Facebook access token below.");
                    return;
                }

                const targetRedirect = config.redirectUri || window.location.origin + window.location.pathname;
                const oauthUrl =
                    "https://www.facebook.com/v21.0/dialog/oauth" +
                    "?client_id=" + encodeURIComponent(config.facebookAppId) +
                    "&redirect_uri=" + encodeURIComponent(targetRedirect) +
                    "&scope=" + encodeURIComponent("email,public_profile") +
                    "&response_type=token";

                window.location.href = oauthUrl;
            });

            toggleTokenBtn.addEventListener("click", function () {
                tokenBox.classList.toggle("open");
            });

            tokenSubmitBtn.addEventListener("click", function () {
                const token = tokenInput.value.trim();
                if (!token) {
                    showStatus("error", "Please paste a Facebook access token.");
                    return;
                }
                authenticateWithFacebookToken(token);
            });

            if (window.location.hash) {
                const params = new URLSearchParams(window.location.hash.substring(1));
                const fbToken = params.get("access_token");
                const fbError = params.get("error_description") || params.get("error");

                if (fbToken || fbError) {
                    history.replaceState(null, "", window.location.pathname + window.location.search);
                }

                if (fbError) {
                    showStatus("error", fbError);
                } else if (fbToken) {
                    authenticateWithFacebookToken(fbToken);
                }
            }
        })();
    </script>
</body>
</html>`;
};
