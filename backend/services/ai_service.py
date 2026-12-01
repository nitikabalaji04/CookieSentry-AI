import os
import time

from google import genai
from google.genai import types
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")

MODEL_NAME = os.getenv(
    "GEMINI_MODEL",
    "gemini-3.5-flash-lite"
)

MAX_RETRIES = 2


def generate_ai_response(prompt):

    if not API_KEY:
        raise ValueError("Gemini API key is missing.")

    client = genai.Client(
        api_key=API_KEY,
        http_options=types.HttpOptions(
            timeout=30000,
            retry_options=types.HttpRetryOptions(
                attempts=1
            )
        )
    )

    try:
        for attempt in range(MAX_RETRIES):

            try:
                response = client.models.generate_content(
                    model=MODEL_NAME,
                    contents=prompt
                )

                if not response.text:
                    raise ValueError("Empty AI response")

                return response.text

            except Exception as error:

                status_code = getattr(error, "code", None)

                retryable = status_code in [
                    429, 500, 502, 503, 504
                ]

                if retryable and attempt < MAX_RETRIES - 1:
                    print("Temporary AI error. Retrying...")
                    time.sleep(2)
                else:
                    raise

    finally:
        client.close()


if __name__ == "__main__":

    try:
        response = generate_ai_response(
            "Explain session cookie security "
            "in two simple sentences."
        )

        print("Gemini AI connected successfully!")
        print("\nAI Response:")
        print(response)

    except Exception as error:
        print("AI connection failed:", error)