import streamlit as st
import yfinance as yf
import pandas as pd
import os
from database import (
    init_db, register_user, verify_user, reset_password,
    get_all_users, update_user_role, delete_user
)
from sentiment import fetch_ticker_news, analyze_headlines_sentiment

# Set up page configuration
st.set_page_config(
    page_title="Stock & Crypto Sentiment Analyzer",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Initialize Database on Startup
init_db()

# Initialize session state variables if they do not exist
if "logged_in" not in st.session_state:
    st.session_state.logged_in = False
if "username" not in st.session_state:
    st.session_state.username = None
if "role" not in st.session_state:
    st.session_state.role = None
if "current_view" not in st.session_state:
    st.session_state.current_view = "Login"  # Options: Login, Sign Up, Forgot Password, Dashboard, Admin

# Check to enforce permission constraints
if st.session_state.logged_in:
    if st.session_state.current_view in ["Login", "Sign Up", "Forgot Password"]:
        st.session_state.current_view = "Dashboard"
else:
    if st.session_state.current_view not in ["Login", "Sign Up", "Forgot Password"]:
        st.session_state.current_view = "Login"

# --- Sidebar Sidebar Navigation / Information ---
st.sidebar.title("Navigation")

if st.session_state.logged_in:
    st.sidebar.markdown(f"**Logged in as:** `{st.session_state.username}`")
    st.sidebar.markdown(f"**Role:** `{st.session_state.role.capitalize()}`")

    # Navigation options for logged-in users
    nav_options = ["Sentiment Analyzer"]
    if st.session_state.role == "admin":
        nav_options.append("Admin Control Panel")

    choice = st.sidebar.radio("Go to:", nav_options)
    if choice == "Sentiment Analyzer":
        st.session_state.current_view = "Dashboard"
    elif choice == "Admin Control Panel":
        st.session_state.current_view = "Admin"

    st.sidebar.markdown("---")
    if st.sidebar.button("Log Out", key="logout_btn", use_container_width=True):
        st.session_state.logged_in = False
        st.session_state.username = None
        st.session_state.role = None
        st.session_state.current_view = "Login"
        st.rerun()
else:
    st.sidebar.markdown("Please log in or register to access the dashboard.")
    choice = st.sidebar.radio("Navigate:", ["Log In", "Sign Up", "Forgot Password"])
    if choice == "Log In":
        st.session_state.current_view = "Login"
    elif choice == "Sign Up":
        st.session_state.current_view = "Sign Up"
    elif choice == "Forgot Password":
        st.session_state.current_view = "Forgot Password"


# --- Page Routing and UI Implementation ---

if st.session_state.current_view == "Login":
    st.title("🔑 Log In")
    st.subheader("Welcome back! Please enter your credentials to access the Sentiment Analyzer dashboard.")

    with st.form("login_form"):
        username = st.text_input("Username")
        password = st.text_input("Password", type="password")
        submit_btn = st.form_submit_button("Log In", use_container_width=True)

        if submit_btn:
            if not username or not password:
                st.error("Please fill in both fields.")
            else:
                user = verify_user(username, password)
                if user:
                    st.session_state.logged_in = True
                    st.session_state.username = user["username"]
                    st.session_state.role = user["role"]
                    st.session_state.current_view = "Dashboard"
                    st.success(f"Welcome, {username}! Logging you in...")
                    st.rerun()
                else:
                    st.error("Invalid username or password.")

    st.markdown("Don't have an account? Select **Sign Up** from the sidebar navigation to register.")


elif st.session_state.current_view == "Sign Up":
    st.title("📝 Sign Up / Register Account")
    st.subheader("Create a new account to unlock the Stock & Cryptocurrency Sentiment Analyzer dashboard.")

    with st.form("signup_form"):
        new_username = st.text_input("Choose Username")
        new_email = st.text_input("Email Address")
        new_password = st.text_input("Choose Password", type="password")
        confirm_password = st.text_input("Confirm Password", type="password")
        signup_submit = st.form_submit_button("Sign Up", use_container_width=True)

        if signup_submit:
            if not new_username or not new_email or not new_password:
                st.error("All fields are required.")
            elif new_password != confirm_password:
                st.error("Passwords do not match.")
            elif "@" not in new_email or "." not in new_email:
                st.error("Please enter a valid email address.")
            else:
                success = register_user(new_username, new_email, new_password)
                if success:
                    st.success("Registration successful! You can now log in using the side menu.")
                else:
                    st.error("Username or Email already registered. Please try a different one.")


elif st.session_state.current_view == "Forgot Password":
    st.title("🔒 Forgot / Reset Password")
    st.subheader("Forgot your password? Reset it securely below.")

    with st.form("forgot_password_form"):
        username_reset = st.text_input("Enter your Username")
        email_reset = st.text_input("Enter your Email Address")
        new_password_reset = st.text_input("Choose New Password", type="password")
        confirm_reset = st.text_input("Confirm New Password", type="password")
        reset_submit = st.form_submit_button("Reset Password", use_container_width=True)

        if reset_submit:
            if not username_reset or not email_reset or not new_password_reset:
                st.error("All fields are required.")
            elif new_password_reset != confirm_reset:
                st.error("Passwords do not match.")
            else:
                success = reset_password(username_reset, email_reset, new_password_reset)
                if success:
                    st.success("Your password has been reset successfully! You can now log in using your new credentials.")
                else:
                    st.error("Username and email combination not found. Please double-check your inputs.")


elif st.session_state.current_view == "Dashboard":
    st.title("📈 Stock and Cryptocurrency Sentiment Analyzer")
    st.subheader(f"Analyze market trends, historical pricing, and headline sentiments for your favorite symbols.")

    # Configuration and Inputs Section
    st.markdown("---")

    # 2-column layout for Inputs: Ticker selection and News API key
    col1, col2 = st.columns([1, 1])

    with col1:
        ticker = st.text_input("Enter Ticker Symbol (e.g., AAPL, TSLA, BTC-USD, ETH-USD):", "AAPL").strip().upper()

    with col2:
        custom_key = st.text_input(
            "Enter News API Key (Optional - Falls back to env var or mock data):",
            type="password",
            placeholder="NEWS_API_KEY_PLACEHOLDER"
        ).strip()

    if st.button("Run Analyzer", key="run_analyzer_btn", use_container_width=True):
        if not ticker:
            st.warning("Please enter a ticker symbol first.")
        else:
            with st.spinner(f"Fetching data and calculating market sentiments for {ticker}..."):
                # --- Part 1: Market Data Fetching (yfinance) ---
                try:
                    ticker_data = yf.Ticker(ticker)
                    # Fetch last 7 days of historical price data (1 day intervals)
                    history = ticker_data.history(period="7d")
                except Exception as e:
                    history = pd.DataFrame()
                    st.error(f"Error fetching historical price data: {e}")

                # --- Part 2: Fetch and Analyze Headlines ---
                headlines = fetch_ticker_news(ticker, api_key=custom_key)
                sentiment_results, avg_score, overall_mood = analyze_headlines_sentiment(headlines)

                # Check if stock data was successfully retrieved
                if history.empty:
                    st.error(f"Could not retrieve historical price data for '{ticker}'. Please verify the symbol is correct.")
                else:
                    # --- Part 3: Render Dashboard Visuals ---
                    st.markdown("### 📊 Market & Sentiment Overview")

                    # Columns to display metrics
                    m1, m2, m3 = st.columns(3)

                    # Sentiment mood color coding
                    if overall_mood == "Positive":
                        mood_color = "🟢"
                    elif overall_mood == "Negative":
                        mood_color = "🔴"
                    else:
                        mood_color = "🟡"

                    # Display metrics
                    current_price = history["Close"].iloc[-1]
                    price_change = history["Close"].iloc[-1] - history["Close"].iloc[0]
                    price_pct = (price_change / history["Close"].iloc[0]) * 100

                    m1.metric(
                        label="Last Closing Price",
                        value=f"${current_price:,.2f}",
                        delta=f"${price_change:,.2f} ({price_pct:+.2f}%)"
                    )
                    m2.metric(label="Market Sentiment Mood", value=f"{mood_color} {overall_mood}")
                    m3.metric(label="Average Sentiment Score (VADER)", value=f"{avg_score:+.4f}")

                    # Display the price chart and news side-by-side or stacked cleanly
                    st.markdown("#### 7-Day Historical Price Trend")
                    # Prepare dataframe for clean native line chart mapping
                    chart_df = history[["Close"]].copy()
                    st.line_chart(chart_df)

                    # Display Analyzed Headlines
                    st.markdown("---")
                    st.markdown(f"#### 📰 Recent Headlines & Sentiment Analysis for **{ticker}**")

                    if not sentiment_results:
                        st.info("No news headlines found or simulated.")
                    else:
                        # Draw news headlines in a nice tabular / readable format
                        for i, res in enumerate(sentiment_results):
                            col_h, col_s = st.columns([4, 1])
                            with col_h:
                                st.write(f"**{i+1}.** {res['headline']}")
                            with col_s:
                                if res['mood'] == "Positive":
                                    st.markdown(f"<span style='color:green'>Positive ({res['score']:+.2f})</span>", unsafe_allow_html=True)
                                elif res['mood'] == "Negative":
                                    st.markdown(f"<span style='color:red'>Negative ({res['score']:+.2f})</span>", unsafe_allow_html=True)
                                else:
                                    st.markdown(f"<span style='color:gray'>Neutral ({res['score']:+.2f})</span>", unsafe_allow_html=True)


elif st.session_state.current_view == "Admin":
    # Admin Control Panel - restricted
    if st.session_state.role != "admin":
        st.error("Access Denied. You must be an Administrator to access this page.")
    else:
        st.title("🛠️ Administrator Control Panel")
        st.subheader("Manage application users, promote roles, or delete user records from the offline SQLite database.")
        st.markdown("---")

        users_list = get_all_users()

        # Display registered users in a clean layout with actions
        st.markdown("#### 👥 Registered Users")

        # We can construct a data table for interactive visualization
        users_df = pd.DataFrame(users_list)
        st.dataframe(users_df, use_container_width=True)

        st.markdown("#### ⚡ Administrative Actions")

        # Actions Form / Selectors
        action_user = st.selectbox(
            "Select User to Edit / Delete:",
            options=users_list,
            format_func=lambda u: f"ID: {u['id']} | Username: {u['username']} | Email: {u['email']} | Role: {u['role']}"
        )

        if action_user:
            col_action1, col_action2, col_action3 = st.columns(3)

            with col_action1:
                # Promote to admin
                if st.button("Promote to Admin", use_container_width=True):
                    success, msg = update_user_role(action_user["id"], "admin")
                    if success:
                        st.success(msg)
                        st.rerun()
                    else:
                        st.error(msg)

            with col_action2:
                # Demote to user
                if st.button("Demote to Standard User", use_container_width=True):
                    success, msg = update_user_role(action_user["id"], "user")
                    if success:
                        st.success(msg)
                        st.rerun()
                    else:
                        st.error(msg)

            with col_action3:
                # Delete user account
                if st.button("🚨 Delete User Account", use_container_width=True):
                    success, msg = delete_user(action_user["id"])
                    if success:
                        st.success(msg)
                        st.rerun()
                    else:
                        st.error(msg)
