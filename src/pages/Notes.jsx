import React, { useEffect, useState } from "react";
import { supabase } from "../supabase";
import { useNavigate } from "react-router-dom";
import BackButton from "../components/BackButton";

export default function Notes() {
  const navigate = useNavigate();
  const [notes, setNotes] = useState([]);
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const [visibleCount, setVisibleCount] = useState(4);

  const fetchNotes = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    let query = supabase
      .from("notes")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (search) query = query.ilike("content", `%${search}%`);

    const { data, error } = await query;
    if (error) console.error("Error fetching notes:", error);
    else setNotes(data);
  };

  useEffect(() => {
    fetchNotes();
  }, [search]);

  const handleSave = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    if (!text.trim()) return;

    const { error } = await supabase.from("notes").insert([
      { user_id: user.id, content: text }
    ]);

    if (error) console.error("Error saving note:", error);
    else {
      setText("");
      fetchNotes();
    }
  };

  const visibleNotes = notes.slice(0, visibleCount);

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#0A1A2F",
        color: "white",
        fontFamily: "Arial, sans-serif",
        padding: "20px",
        boxSizing: "border-box"
      }}
    >
      {/* Botón Atrás */}
      <div style={{ position: "fixed", top: "20px", left: "20px", zIndex: 10 }}>
        <BackButton />
      </div>

      {/* Contenido centrado */}
      <div style={{ maxWidth: "500px", margin: "80px auto 0 auto" }}>
        <h1 style={{ marginBottom: "20px", textAlign: "center" }}>Bloc de Notas</h1>

        {/* Buscador */}
        <input
          type="text"
          placeholder="Buscar notas..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            marginBottom: "15px",
            borderRadius: "8px",
            border: "none",
            outline: "none",
            fontSize: "14px"
          }}
        />

        {/* Nueva nota */}
        <textarea
          placeholder="Escribe tu nota..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            marginBottom: "10px",
            borderRadius: "8px",
            border: "none",
            outline: "none",
            fontSize: "14px",
            minHeight: "80px"
          }}
        />

        <button
          onClick={handleSave}
          style={{
            width: "100%",
            padding: "10px",
            borderRadius: "8px",
            border: "none",
            backgroundColor: "#B3D4FC",
            color: "#0A1A2F",
            fontWeight: "bold",
            cursor: "pointer",
            marginBottom: "20px"
          }}
        >
          Guardar Nota
        </button>

        {/* Listado de notas */}
        <div>
          {visibleNotes.length === 0 && <p>No hay notas.</p>}
          {visibleNotes.map((note) => (
            <div
              key={note.id}
              style={{
                backgroundColor: "#112A45",
                padding: "10px",
                borderRadius: "8px",
                marginBottom: "10px",
                wordBreak: "break-word"
              }}
            >
              {note.content}
              <div style={{ fontSize: "10px", textAlign: "right", marginTop: "5px" }}>
                {new Date(note.created_at).toLocaleString()}
              </div>
            </div>
          ))}
        </div>

        {/* Botones mostrar más/menos */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            marginTop: "10px",
            gap: "10px"
          }}
        >
          {visibleCount < notes.length && (
            <button
              onClick={() => setVisibleCount(visibleCount + 4)}
              style={{
                padding: "8px 12px",
                borderRadius: "8px",
                border: "none",
                backgroundColor: "#B3D4FC",
                color: "#0A1A2F",
                fontWeight: "bold",
                cursor: "pointer"
              }}
            >
              Mostrar más
            </button>
          )}

          {visibleCount > 4 && (
            <button
              onClick={() => setVisibleCount(4)}
              style={{
                padding: "8px 12px",
                borderRadius: "8px",
                border: "none",
                backgroundColor: "#B3D4FC",
                color: "#0A1A2F",
                fontWeight: "bold",
                cursor: "pointer"
              }}
            >
              Mostrar menos
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

