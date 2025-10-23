import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/router";
import Link from "next/link"; // Import Link for navigation

const SignupPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) throw error;

      // On successful signup, Supabase sends a confirmation email.
      // Let's alert the user and send them to the login page.
      alert("Signup successful! Please login with your credentials,");
      router.push("/login");
    } catch (error) {
      if (error instanceof Error) {
        alert(error.message);
      } else {
        alert("An unknown error occurred during sign up.");
      }
    }
  };

  return (
    <div className="center-container">
      <div style={containerStyle}>
        <h2>Create Account</h2>
        <form onSubmit={handleSignUp} style={formStyle}>
          <input
            type="email"
            placeholder="Your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={inputStyle}
          />
          <input
            type="password"
            placeholder="Your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={inputStyle}
          />
          <button type="submit" style={buttonStyle}>
            Sign Up
          </button>
        </form>
        <p style={{ marginTop: "15px" }}>
          Already have an account?{" "}
          <Link href="/login" style={{ color: "#007bff" }}>
            Log In
          </Link>
        </p>
      </div>
    </div>
  );
};

// Reusing the same basic styles from the login page
const containerStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  height: "100vh",
};

const formStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "10px",
  width: "300px",
};

const inputStyle: React.CSSProperties = {
  padding: "10px",
  borderRadius: "5px",
  border: "1px solid #ccc",
};

const buttonStyle: React.CSSProperties = {
  padding: "10px",
  borderRadius: "5px",
  border: "none",
  backgroundColor: "#28a745", // Green for sign up
  color: "white",
  cursor: "pointer",
};

export default SignupPage;
