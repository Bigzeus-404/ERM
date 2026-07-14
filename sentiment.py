import os
import random
from newsapi import NewsApiClient
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

# Initialize VADER analyzer
analyzer = SentimentIntensityAnalyzer()

def get_sentiment_classification(score):
    if score >= 0.05:
        return "Positive"
    elif score <= -0.05:
        return "Negative"
    else:
        return "Neutral"

def analyze_headlines_sentiment(headlines):
    """
    Given a list of headlines, runs VADER sentiment on each.
    Returns:
       list of dicts: [{'headline': ..., 'score': ..., 'mood': ...}]
       float: average compound score
       string: overall mood (Positive, Negative, Neutral)
    """
    if not headlines:
        return [], 0.0, "Neutral"

    results = []
    total_score = 0.0
    for h in headlines:
        score = analyzer.polarity_scores(h)['compound']
        results.append({
            'headline': h,
            'score': score,
            'mood': get_sentiment_classification(score)
        })
        total_score += score

    avg_score = total_score / len(headlines)
    overall_mood = get_sentiment_classification(avg_score)

    return results, avg_score, overall_mood

def fetch_ticker_news(ticker, api_key=None):
    """
    Fetches news related to the ticker using newsapi-python.
    If no API key is specified (or environment variable NEWS_API_KEY is missing),
    or if newsapi-python fails, it falls back to generating plausible mock stock/crypto headlines.
    """
    news_key = api_key or os.environ.get("NEWS_API_KEY")

    if not news_key or news_key.strip() == "" or news_key.strip() == "YOUR_NEWS_API_KEY":
        # No key provided, fallback to mock data
        return get_mock_news(ticker)

    try:
        newsapi = NewsApiClient(api_key=news_key)
        response = newsapi.get_everything(
            q=ticker,
            language='en',
            sort_by='publishedAt',
            page_size=10
        )
        if response and response.get('status') == 'ok':
            articles = response.get('articles', [])
            headlines = [article['title'] for article in articles if article.get('title')]
            if headlines:
                return headlines
        # If response was empty or status was not 'ok'
        return get_mock_news(ticker)
    except Exception as e:
        # Fallback in case of network issue, invalid API key, etc.
        return get_mock_news(ticker)

def get_mock_news(ticker):
    """
    Generates high-quality mock stock or crypto news headlines for testing / fallback purposes.
    """
    templates = [
        f"Analysts predict huge breakout potential for {ticker} in the coming quarters.",
        f"Why {ticker} is dominating headlines as investor confidence surges.",
        f"Fears of regulatory crackdown hit {ticker} and associated markets.",
        f"Is {ticker} undervalued? Fundamental analysis suggests a strong buy.",
        f"Market correction looms over {ticker} as short-term traders take profit.",
        f"{ticker} announces key strategic partnership with leading technology firm.",
        f"Institutional investors are silently accumulating {ticker} at current prices.",
        f"New security concerns emerge around the ecosystem of {ticker}.",
        f"Why retail investors are fleeing {ticker} in favor of safer assets.",
        f"Surprise earnings beat boosts {ticker} to new multi-month highs."
    ]
    # Return 5-7 random headlines from template to keep it realistic
    count = random.randint(5, 7)
    return random.sample(templates, k=count)
