import React, { useEffect, useState } from "react";
import { supabase } from "../supabase";
import { useNavigate } from "react-router-dom";
import BackButton from "../components/BackButton";

export default function DashboardUser() {
  const navigate = useNavigate();
  const [userName, setUserName] = useState("Usuario");
  const [tasks, setTasks] = useState([]);
  const [visibleCount, setVisibleCount] = useState(4);
  const [modalPhoto, setModalPhoto] = useState(null);

  // ------------------------------
  // OBTENER NOMBRE DEL USUARIO
  // ------------------------------
  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from("profiles")
        .select("name")
        .eq("id", user.id)
        .maybeSingle();

      if (profile?.name) setUserName(profile.name);
    };

    fetchProfile();
  }, []);

  // ------------------------------
  // OBTENER TAREAS DEL USUARIO
  // ------------------------------
  const fetchTasks = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: tasksData, error } = await supabase
      .from("tasks")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) return console.error(error);

    // Generar URLs públicas de fotos
    const tasksWithUrls = tasksData.map(t => {
      if (t.photo_url) {
        const fileName = t.photo_url.split("/").pop();
        const { data: urlData } = supabase.storage.from("task-photos").getPublicUrl(fileName);
        t.photo_url = urlData.publicUrl;
      }
      return t;
    });

    setTasks(tasksWithUrls);
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // ------------------------------
  // RENDER
  // ------------------------------
  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#0A1A2F",
        color: "white",
        padding: "20px",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        alignItems: "center"
      }}
    >
      {/* Botón atrás */}
      <div style={{ position: "fixed", top: "20px", left: "20px" }}>
        <BackButton />
      </div>

      <h1 style={{ fontSize: "2rem", marginBottom: "10px" }}>
        Dashboard Usuario — {userName}
      </h1>

      {/* Botón Bloc de Notas */}
      <button
        onClick={() => navigate("/notes")}
        style={{
          marginBottom: "20px",
          padding: "8px 12px",
          borderRadius: "8px",
          border: "none",
          backgroundColor: "#B3D4FC",
          color: "#0A1A2F",
          fontWeight: "bold",
          cursor: "pointer"
        }}
      >
        Ir al Bloc de Notas
      </button>

      {/* TAREAS */}
      <div style={{ maxWidth: "700px", width: "100%" }}>
        {tasks.slice(0, visibleCount).map(t => (
          <div
            key={t.id}
            style={{
              backgroundColor: "#1A2A4F",
              padding: "12px",
              borderRadius: "10px",
              marginBottom: "15px"
            }}
          >
            <p><strong>Zona:</strong> {t.zona}</p>
            {t.direccion && (
              <p>
                <strong>Dirección:</strong>{" "}
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(t.direccion)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: "#B3D4FC", textDecoration: "underline" }}
                >
                  {t.direccion}
                </a>
              </p>
            )}
            <p>{t.text}</p>

            {t.photo_url && (
              <img
                src={t.photo_url}
                alt="Foto tarea"
                style={{
                  maxWidth: "150px",
                  borderRadius: "8px",
                  marginTop: "8px",
                  cursor: "pointer"
                }}
                onClick={() => setModalPhoto(t.photo_url)}
              />
            )}
          </div>
        ))}

        {/* BOTÓN MOSTRAR MÁS */}
        {tasks.length > 4 && (
          <button
            onClick={() =>
              setVisibleCount(visibleCount === 4 ? tasks.length : 4)
            }
            style={{
              width: "100%",
              padding: "10px",
              marginTop: "10px",
              borderRadius: "8px",
              border: "none",
              backgroundColor: "#B3D4FC",
              color: "#0A1A2F",
              fontWeight: "bold",
              cursor: "pointer"
            }}
          >
            {visibleCount === 4 ? "Mostrar más" : "Mostrar menos"}
          </button>
        )}
      </div>

      {/* MODAL FOTO */}
      {modalPhoto && (
        <div
          onClick={() => setModalPhoto(null)}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.8)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000
          }}
        >
          <img
            src={modalPhoto}
            alt="Ampliada"
            style={{ maxWidth: "90%", maxHeight: "90%", borderRadius: "10px" }}
          />
        </div>
      )}
    </div>
  );
}
