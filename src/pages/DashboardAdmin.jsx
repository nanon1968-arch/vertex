import React, { useEffect, useState } from "react";
import { supabase } from "../supabase";
import { useNavigate } from "react-router-dom";
import BackButton from "../components/BackButton";

export default function DashboardAdmin() {
  const navigate = useNavigate();
  const [adminName, setAdminName] = useState("Admin");
  const [tasks, setTasks] = useState([]);
  const [visibleCount, setVisibleCount] = useState(4);
  const [modalPhoto, setModalPhoto] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from("profiles")
        .select("name")
        .eq("id", user.id)
        .maybeSingle();

      if (profile?.name) setAdminName(profile.name);
    };
    fetchProfile();
  }, []);

  const fetchTasks = async () => {
    const { data: tasksData, error: taskError } = await supabase
      .from("tasks")
      .select("*")
      .order("created_at", { ascending: false });
    if (taskError) return console.error(taskError);

    setTasks(tasksData);
  };

  useEffect(() => { fetchTasks(); }, []);

  return (
    <div style={{ minHeight:"100vh", display:"flex", flexDirection:"column", alignItems:"center", padding:"20px", backgroundColor:"#0A1A2F", color:"white" }}>
      <div style={{ position:"absolute", top:"20px", left:"20px" }}>
        <BackButton />
      </div>

      <h1 style={{ fontSize:"2rem", marginBottom:"10px" }}>Dashboard Admin: {adminName}</h1>

      <div style={{ marginTop:"10px", maxWidth:"700px" }}>
        {tasks.slice(0, visibleCount).map(t => (
          <div key={t.id} style={{ backgroundColor:"#1A2A4F", padding:"10px", marginBottom:"10px", borderRadius:"8px" }}>
            <p><strong>Usuario:</strong> {t.user_email}</p>
            <p>{t.text}</p>
          </div>
        ))}
        {tasks.length > 4 && (
          <button onClick={() => setVisibleCount(visibleCount === 4 ? tasks.length : 4)}
                  style={{ padding:"8px 12px", borderRadius:"8px", border:"none", backgroundColor:"#B3D4FC", color:"#0A1A2F", fontWeight:"bold", cursor:"pointer" }}>
            {visibleCount === 4 ? "Mostrar más" : "Mostrar menos"}
          </button>
        )}
      </div>

      {modalPhoto && (
        <div style={{position:"fixed", top:0, left:0, right:0, bottom:0, backgroundColor:"rgba(0,0,0,0.8)", display:"flex", justifyContent:"center", alignItems:"center", zIndex:1000}} onClick={()=>setModalPhoto(null)}>
          <img src={modalPhoto} alt="Ampliada" style={{ maxWidth:"90%", maxHeight:"90%", borderRadius:"8px" }} />
        </div>
      )}
    </div>
  );
}
