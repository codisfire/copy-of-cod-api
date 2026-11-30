from flask import Flask, jsonify, request, send_from_directory

app = Flask(__name__, static_folder="static", static_url_path="")

character_list = [
  {
    "name": "John Price",
    "games": ["Modern Warfare (2019)", "Modern Warfare II (2022)", "Modern Warfare III (2023)"],
    "faction": "Task Force 141",
    "first_appearance": "Modern Warfare (2019)",
    "wiki_url": "https://fandom.com"
  },
  {
    "name": "Kyle 'Gaz' Garrick",
    "games": ["Modern Warfare (2019)", "Modern Warfare II (2022)", "Modern Warfare III (2023)"],
    "faction": "Task Force 141",
    "first_appearance": "Modern Warfare (2019)",
    "wiki_url": "https://fandom.com"
  },
  {
    "name": "Simon 'Ghost' Riley",
    "games": ["Modern Warfare II (2022)", "Modern Warfare III (2023)"],
    "faction": "Task Force 141",
    "first_appearance": "Modern Warfare II (2022)",
    "wiki_url": "https://fandom.com"
  },
  {
    "name": "Johnny 'Soap' MacTavish",
    "games": ["Modern Warfare II (2022)", "Modern Warfare III (2023)"],
    "faction": "Task Force 141",
    "first_appearance": "Modern Warfare II (2022)",
    "wiki_url": "https://fandom.com"
  },
  {
    "name": "Alejandro Vargas",
    "games": ["Modern Warfare II (2022)", "Modern Warfare III (2023)"],
    "faction": "Los Vaqueros; Task Force 141 (ally)",
    "first_appearance": "Modern Warfare II (2022)",
    "wiki_url": "https://fandom.com"
  },
  {
    "name": "Rodolfo 'Rudy' Parra",
    "games": ["Modern Warfare II (2022)", "Modern Warfare III (2023)"],
    "faction": "Los Vaqueros",
    "first_appearance": "Modern Warfare II (2022)",
    "wiki_url": "https://fandom.com"
  },
  {
    "name": "Farah Karim",
    "games": ["Modern Warfare (2019)", "Modern Warfare II (2022)"],
    "faction": "Urzikstan Liberation Force",
    "first_appearance": "Modern Warfare (2019)",
    "wiki_url": "https://fandom.com"
  },
  {
    "name": "Alex Keller",
    "games": ["Modern Warfare (2019)", "Modern Warfare II (2022)"],
    "faction": "CIA; Task Force 141 (ally)",
    "first_appearance": "Modern Warfare (2019)",
    "wiki_url": "https://fandom.com"
  },
  {
    "name": "Vladimir Makarov",
    "games": ["Modern Warfare III (2023)"],
    "faction": "Konni Group",
    "first_appearance": "Modern Warfare III (2023)",
    "wiki_url": "https://fandom.com"
  },
  {
    "name": "Hassan Zyani",
    "games": ["Modern Warfare II (2022)"],
    "faction": "Iranian Quds Force (fictionalized)",
    "first_appearance": "Modern Warfare II (2022)",
    "wiki_url": "https://fandom.com"
  },
  {
    "name": "Graves",
    "games": ["Modern Warfare II (2022)", "Modern Warfare III (2023)"],
    "faction": "Shadow Company",
    "first_appearance": "Modern Warfare II (2022)",
    "wiki_url": "https://fandom.com"
  },
  {
    "name": "Konni Group (General)",
    "games": ["Modern Warfare III (2023)"],
    "faction": "Konni Group",
    "first_appearance": "Modern Warfare III (2023)",
    "wiki_url": "https://fandom.com"
  },
  {
    "name": "Logan Walker",
    "games": ["Call of Duty: Ghosts"],
    "faction": "Ghosts",
    "first_appearance": "Call of Duty: Ghosts",
    "wiki_url": "https://fandom.com"
  },
  {
    "name": "David 'Hesh' Walker",
    "games": ["Call of Duty: Ghosts"],
    "faction": "Ghosts",
    "first_appearance": "Call of Duty: Ghosts",
    "wiki_url": "https://fandom.com"
  },
  {
    "name": "Elias Walker",
    "games": ["Call of Duty: Ghosts"],
    "faction": "Ghosts",
    "first_appearance": "Call of Duty: Ghosts",
    "wiki_url": "https://fandom.com"
  },
  {
    "name": "Keegan P. Russ",
    "games": ["Call of Duty: Ghosts"],
    "faction": "Ghosts",
    "first_appearance": "Call of Duty: Ghosts",
    "wiki_url": "https://fandom.com"
  },
  {
    "name": "Thomas A. Merrick",
    "games": ["Call of Duty: Ghosts"],
    "faction": "Ghosts",
    "first_appearance": "Call of Duty: Ghosts",
    "wiki_url": "https://fandom.com"
  },
  {
    "name": "Riley",
    "games": ["Call of Duty: Ghosts"],
    "faction": "Ghosts (K9 Unit)",
    "first_appearance": "Call of Duty: Ghosts",
    "wiki_url": "https://fandom.com"
  },
  {
    "name": "Gabriel Rorke",
    "games": ["Call of Duty: Ghosts"],
    "faction": "Federation (former Ghosts)",
    "first_appearance": "Call of Duty: Ghosts",
    "wiki_url": "https://fandom.com"
  },
  {
    "name": "Victor Ramos",
    "games": ["Call of Duty: Ghosts"],
    "faction": "Federation",
    "first_appearance": "Call of Duty: Ghosts",
    "wiki_url": "https://fandom.com"
  },
  {
    "name": "Jacob 'Ajax' Hendricks",
    "games": ["Call of Duty: Ghosts"],
    "faction": "Ghosts",
    "first_appearance": "Call of Duty: Ghosts",
    "wiki_url": "https://fandom.com"
  },
  {
    "name": "Kate Laswell",
    "games": ["Modern Warfare (2019)", "Modern Warfare II (2022)", "Modern Warfare III (2023)"],
    "faction": "CIA; Task Force 141 (ally)",
    "first_appearance": "Modern Warfare (2019)",
    "wiki_url": "https://fandom.com"
  },
  {
    "name": "Kick",
    "games": ["Call of Duty: Ghosts"],
    "faction": "Ghosts",
    "first_appearance": "Call of Duty: Ghosts",
    "wiki_url": "https://fandom.com"
  },
  {
    "name": "König",
    "games": ["Modern Warfare II (2022)", "Modern Warfare III (2023)"],
    "faction": "KorTac; SpecGru (multiplayer canon)",
    "first_appearance": "Modern Warfare II (2022)",
    "wiki_url": "https://fandom.com"
  }
]

def search_character(query):
    query = query.lower()
    results = []
    for character in character_list:
        combined = (
            character["name"] + " " +
            " ".join(character["games"]) + " " +
            character["faction"] + " " +
            character["first_appearance"]
        ).lower()
        if query in combined:
            results.append(character)
    return results

# -----------------------------
# PWA & API ROUTES
# -----------------------------

@app.get("/")
def index():
    return send_from_directory(app.static_folder, "index.html")

@app.get("/sw.js")
def service_worker():
    response = send_from_directory(app.static_folder, "sw.js")
    response.headers["Service-Worker-Allowed"] = "/"
    return response

@app.get("/api/all")
def all_characters():
    return jsonify(character_list)

@app.get("/characters/<name>")
def get_character(name):
    results = search_character(name)
    if results:
        return jsonify(results)
    return jsonify({"error": "Character not found"}), 404

@app.get("/characters")
def list_characters():
    return jsonify([c["name"] for c in character_list])

@app.get("/search")
def search():
    query = request.args.get("q", "")
    results = search_character(query)
    return jsonify(results)

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
