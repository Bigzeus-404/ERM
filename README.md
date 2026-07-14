# Stock and Cryptocurrency Sentiment Analyzer Dashboard

An enterprise-grade, interactive **Stock & Cryptocurrency Sentiment Analyzer** with dual authentication features, offline SQL-backed registration, and a complete Administrator panel. This dashboard allows standard users to research real-time 7-day historical prices and dynamic news headline sentiment analysis for any stock ticker or cryptocurrency token.

## Key Features

1. **Robust Authentication Suite**:
   - **User Sign-Up**: Register secure accounts offline using modern SQLite databases with SHA-256 secure password salting.
   - **User Login**: Secure session tracking and permission control.
   - **Forgot / Reset Password**: Reset credentials using Username and Email validation directly within the interface.
2. **Dynamic Sentiment Analyzer Dashboard**:
   - Accepts any stock ticker (e.g., `AAPL`, `TSLA`, `MSFT`) or cryptocurrency (e.g., `BTC-USD`, `ETH-USD`).
   - Fetches the last **7 days** of historical pricing data using `yfinance` and plots daily trends natively.
   - Gathers dynamic headlines via the official `newsapi-python` package.
   - Automatically **falls back gracefully** to smart, randomized, high-quality stock-specific simulated/mock news headlines if no API key is specified, allowing instant out-of-the-box local testing.
   - Computes individual VADER compound sentiment scores for every news headline.
   - Computes aggregated overall average sentiment compound scores and categorizes current market mood as **Positive**, **Negative**, or **Neutral**.
3. **Advanced Admin Panel**:
   - Protected route accessible strictly to users with the `admin` role.
   - Displays registry tables with registered IDs, Usernames, Emails, and current roles.
   - Promotes standard users to administrator or demotes admins.
   - Safely handles user account deletions, with automated rules preventing the deletion/demotion of the final remaining administrator.

---

## Installation & Setup Guide

Ensure Python 3.8+ is installed on your local operating system.

### 1. Install Dependencies
Navigate to the root directory containing the cloned project and install all required packages listed in `requirements.txt`:

```bash
pip install -r requirements.txt
```

### 2. Configure News API Key (Optional)
The application can retrieve actual, live real-time news headlines using the [News API](https://newsapi.org/). To configure your API key, you have two options:

- **Option A (Environment Variable)**: Export your API key in your system environment before running the app:
  ```bash
  # Linux/macOS
  export NEWS_API_KEY="your_actual_news_api_key_here"

  # Windows (Command Prompt)
  set NEWS_API_KEY=your_actual_news_api_key_here

  # Windows (PowerShell)
  $env:NEWS_API_KEY="your_actual_news_api_key_here"
  ```
- **Option B (Directly in Streamlit UI)**: Inside the dashboard, you can paste your API key directly into the secure, masked text-field password input on the main screen to run analyzed tickers.

*Note: If no API key is provided, the application will automatically fall back to generating realistic mock headlines for the queried ticker, maintaining full sentiment analyzer capabilities for evaluation.*

---

## Running the Application

To launch the local web server and view the Streamlit interface, execute the following command in your terminal from the repository root:

```bash
streamlit run app.py
```

Streamlit will compile and launch the dashboard, typically opening automatically on **`http://localhost:8501`**.

---

## Default Admin Credentials

For quick evaluation and testing of administrative functions, a default admin user is securely seeded into the `users.db` database on the initial application start-up. Use the following credentials to access the **Admin Control Panel**:

- **Username**: `admin`
- **Password**: `adminpassword`
