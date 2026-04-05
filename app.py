from flask import Flask, request, jsonify
from flask_cors import CORS
from openai import OpenAI

app = Flask(__name__)
CORS(app)

client = OpenAI(api_key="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")


# 🎭 System prompt based on mode
def get_system_prompt(mode):
    if mode == "sarcastic":
        return "You are a sarcastic study assistant with witty humor."
    elif mode == "motivational":
        return "You are an encouraging and motivating teacher."
    else:
        return "You are a clear and helpful study assistant."


# 🧠 SIMPLE ML LOGIC (replace later with XLNet)
def detect_mode(user_input):
    text = user_input.lower()

    # 🔥 Simulating ML classification
    if any(word in text for word in ["stress", "fail", "tired", "sad", "exams are hard", "nervous", "anxious", "worried"]):
        return "motivational"

    elif any(word in text for word in ["explain", "define", "what is", "derive"]):
        return "normal"

    else:
        return "sarcastic"


@app.route("/chat", methods=["POST"])
def chat_api():
    data = request.json

    user_input = data.get("message")
    user_mode = data.get("mode", "auto")  # auto/manual

    # 🔥 AUTO MODE LOGIC
    if user_mode == "auto":
        mode = detect_mode(user_input)
    else:
        mode = user_mode

    messages = [
        {"role": "system", "content": get_system_prompt(mode)},
        {"role": "user", "content": user_input}
    ]

    response = client.chat.completions.create(
        model="gpt-4.1-mini",
        messages=messages
    )

    reply = response.choices[0].message.content

    return jsonify({
        "reply": reply,
        "mode_used": mode  # optional (for debugging/UI)
    })

@app.route("/ping")
def ping():
    return jsonify({"status": "ok"})

if __name__ == "__main__":
    app.run(debug=True, host='0.0.0.0', port=5000)
