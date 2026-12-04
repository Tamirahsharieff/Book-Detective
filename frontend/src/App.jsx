import { useState } from "react";
import "./App.css";

const API_URL = "http://127.0.0.1:8000/search/results";

function App() {
  const [clue, setClue] = useState("");
  const [clueType, setClueType] = useState("scene");
  const [confidence, setConfidence] = useState("certain");
  const [clues, setClues] = useState([]);

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const addClue = () => {
    if (clue.trim() === "") return;

    const newClue = {
      clue_type: clueType,
      description: clue.trim(),
      confidence: confidence
    };

    setClues((previousClues) => [...previousClues, newClue]);
    setClue("");
    setResults([]);
    setError("");
  };

  const removeClue = (indexToRemove) => {
    setClues((previousClues) =>
      previousClues.filter((_, index) => index !== indexToRemove)
    );
    setResults([]);
  };

  const searchBooks = async () => {
    if (clues.length === 0) {
      setError("Please add at least one clue before searching.");
      return;
    }

    setLoading(true);
    setError("");
    setResults([]);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          clues: clues,
          max_results: 5
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.detail
            ? JSON.stringify(errorData.detail)
            : "Book search failed. Please try again."
        );
      }

      const data = await response.json();
      setResults(data.results || []);
    } catch (err) {
      setError(
        err.message ||
        "Could not connect to the backend. Make sure the FastAPI server is running."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="navbar">
        <h2>📖 Book Detective</h2>
        <span>Find the story you can't remember</span>
      </header>

      <main className="main-content">
        <p className="tagline">EVERY STORY LEAVES A CLUE</p>

        <h1>
          Lost a book?
          <br />
          Let's find it.
        </h1>

        <p className="intro">
          Remember a scene, a character, or just a tiny detail?
          Tell us what you remember. We'll help you uncover the book.
        </p>

        <section className="clue-box">
          <h2>Memory Reconstruction Room</h2>

          <p>
            Start by describing anything you remember about the book.
          </p>

          <label htmlFor="clue-type">What kind of clue is it?</label>
          <select
            id="clue-type"
            value={clueType}
            onChange={(event) => setClueType(event.target.value)}
          >
            <option value="scene">Scene</option>
            <option value="character">Character</option>
            <option value="setting">Setting</option>
            <option value="object">Object</option>
            <option value="mood">Mood</option>
            <option value="quote">Quote</option>
            <option value="cover_detail">Cover detail</option>
            <option value="other">Other</option>
          </select>

          <label htmlFor="confidence">How sure are you?</label>
          <select
            id="confidence"
            value={confidence}
            onChange={(event) => setConfidence(event.target.value)}
          >
            <option value="certain">I'm certain</option>
            <option value="vague">I'm a little unsure</option>
            <option value="possibly_misremembered">
              I might be remembering it incorrectly
            </option>
          </select>

          <textarea
            placeholder="For example: I remember a girl who discovered a secret garden..."
            value={clue}
            onChange={(event) => setClue(event.target.value)}
          />

          <button type="button" onClick={addClue}>
            + Add a clue
          </button>

          {clues.length > 0 && (
            <div className="clue-list">
              <h3>Your clues ({clues.length})</h3>

              {clues.map((item, index) => (
                <div className="clue-item" key={index}>
                  <p>
                    <strong>{index + 1}. {item.clue_type}</strong>
                    <br />
                    {item.description}
                  </p>
                  <small>Confidence: {item.confidence}</small>

                  <button
                    type="button"
                    onClick={() => removeClue(index)}
                  >
                    Remove
                  </button>
                </div>
              ))}

              <button
                type="button"
                onClick={searchBooks}
                disabled={loading}
              >
                {loading ? "Searching..." : "Find my book"}
              </button>
            </div>
          )}

          {error && (
            <p className="error-message">{error}</p>
          )}
        </section>

        {results.length > 0 && (
          <section className="results-section">
            <h2>Your Detective Results</h2>
            <p>Here are the books that best match your clues.</p>

            {results.map((result, index) => (
              <article className="result-card" key={result.book_id ?? index}>
                <h3>{index + 1}. {result.title}</h3>

                <p>
                  <strong>Author:</strong>{" "}
                  {Array.isArray(result.authors)
                    ? result.authors.join(", ")
                    : result.authors}
                </p>

                <p>{result.description}</p>

                <p>
                  <strong>Similarity score:</strong>{" "}
                  {Number(result.similarity_score).toFixed(2)}
                </p>

                {result.matching_evidence?.length > 0 && (
                  <div>
                    <h4>Matching evidence</h4>
                    {result.matching_evidence.map((evidence, evidenceIndex) => (
                      <p key={evidenceIndex}>
                        {evidence.clue}
                        {evidence.matched_words?.length > 0 && (
                          <> — Matched words: {evidence.matched_words.join(", ")}</>
                        )}
                      </p>
                    ))}
                  </div>
                )}

                {result.unmatched_clues?.length > 0 && (
                  <div>
                    <h4>Unmatched clues</h4>
                    {result.unmatched_clues.map((item, itemIndex) => (
                      <p key={itemIndex}>
                        {typeof item === "string"
                          ? item
                          : item.description || item.clue}
                      </p>
                    ))}
                  </div>
                )}

                {result.conflicting_clues?.length > 0 && (
                  <div>
                    <h4>Conflicting clues</h4>
                    {result.conflicting_clues.map((item, itemIndex) => (
                      <p key={itemIndex}>
                        {typeof item === "string"
                          ? item
                          : item.description || item.clue}
                      </p>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </section>
        )}

        {!loading && results.length === 0 && clues.length > 0 && !error && (
          <p className="search-hint">
            Your clues are ready. Select "Find my book" to search.
          </p>
        )}
      </main>
    </div>
  );
}

export default App;