import React, { useState } from "react";
import { supabase } from "../supabase";
import { useNavigate } from "react-router-dom";
import "./Auth.css";
import { getPushId } from "../utils/push";

export default function Auth() {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");

  const navigate = useNavigate();

  const savePushId = async (userId) => {
    const pushId = await getPushId();
    if (!pushId) return;

    try {
      await supabase
        .from("profiles")
        .update({ push_id: pushId })
        .eq("id", userId);
      console.log("Push ID guardado en Supabase:", pushId);
    } catch (err) {
      console.error("❌ Error guardando Push ID:", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg("");

    if (mode === "login") {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return setMsg(error.message);

      const user = data.user;

      let { data: profile } = await supabase
        .from("profiles")
        .select("role, name")
        .eq("id", user.id)
        .maybeSingle();

      if (!profile) {
        await supabase.from("profiles").insert([
          { id: user.id, email: user.email, role: "user", name: user.email.split("@")[0] }
        ]);
        profile = { role: "user", name: user.email.split("@")[0] };
      }

      localStorage.setItem("userName", profile.name);

      // Guardar Push ID
      savePushId(user.id);

      if (profile.role === "admin") navigate("/admin");
      else navigate("/user");

    } else {
      // REGISTRO
      const { data: userData, error: signUpErr } = await supabase.auth.signUp({ email, password });
      if (signUpErr) return setMsg(signUpErr.message);

      const displayName = name.trim() || email.split("@")[0];

      await supabase.from("profiles").insert([
        { id: userData.user.id, email, role: "user", name: displayName }
      ]);

      // Guardar Push ID
      savePushId(userData.user.id);

      setMsg("Registro correcto, revisa tu correo");
    }
  };

  const handleForgotPassword = async () => {
    if (!email) return setMsg("Introduce tu correo");
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    setMsg(error ? error.message : "Revisa tu correo para restablecer la contraseña");
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h1>{mode === "login" ? "Iniciar Sesión" : "Registrarse"}</h1>

        <form onSubmit={handleSubmit}>
          {mode === "register" && (
            <input
              type="text"
              placeholder="Tu nombre (opcional)"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          )}
          <input
            type="email"
            placeholder="Correo electrónico"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit">{mode === "login" ? "Entrar" : "Registrarse"}</button>
        </form>

        {mode === "login" && (
          <button className="forgot-btn" onClick={handleForgotPassword}>
            ¿Olvidaste la contraseña?
          </button>
        )}

        {msg && <p className="auth-msg">{msg}</p>}

        <div className="auth-switch">
          {mode === "login" ? (
            <button onClick={() => setMode("register")}>Crear cuenta</button>
          ) : (
            <button onClick={() => setMode("login")}>Iniciar sesión</button>
          )}
        </div>
      </div>
    </div>
  );
}
