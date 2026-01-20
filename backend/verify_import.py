try:
    import google.generativeai as genai
    print("Google GenerativeAI import successful")
except ImportError as e:
    print(f"ImportError: {e}")

try:
    from app.routers import matches
    print("Matches router import successful")
except Exception as e:
    print(f"Router Import Error: {e}")
