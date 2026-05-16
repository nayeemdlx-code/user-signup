import { useEffect, useMemo, useState } from "react";
import { Phone, Lock, User, Calendar, LogOut, Save, ShieldCheck } from "lucide-react";

const STORAGE_KEY = "phone_signup_dashboard_user";

function cleanPhone(value) {
  return value.replace(/[^0-9+]/g, "").slice(0, 15);
}

function isValidBangladeshPhone(phone) {
  const normalized = phone.replace(/\s/g, "");
  return /^01[3-9][0-9]{8}$/.test(normalized) || /^\+8801[3-9][0-9]{8}$/.test(normalized);
}

export default function App() {
  const [screen, setScreen] = useState("signup");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const savedUser = localStorage.getItem(STORAGE_KEY);

    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        setPhone(user.phone || "");
        setName(user.name || "");
        setAge(user.age || "");
        setScreen("dashboard");
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, []);

  const profileCompletion = useMemo(() => {
    let score = 0;
    if (phone) score += 34;
    if (name.trim()) score += 33;
    if (age) score += 33;
    return score;
  }, [phone, name, age]);

  function handleSignup(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!isValidBangladeshPhone(phone)) {
      setError("সঠিক বাংলাদেশি ফোন নম্বর দিন। যেমন: 017XXXXXXXX");
      return;
    }

    if (password.length < 6) {
      setError("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।");
      return;
    }

    if (password !== confirmPassword) {
      setError("দুইবার দেওয়া পাসওয়ার্ড একই হয়নি।");
      return;
    }

    const user = {
      phone,
      password,
      name: "",
      age: "",
      createdAt: new Date().toISOString()
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    setName("");
    setAge("");
    setScreen("dashboard");
    setMessage("সাইনআপ সফল হয়েছে। এখন আপনার প্রোফাইল আপডেট করুন।");
  }

  function handleProfileUpdate(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    const numericAge = Number(age);

    if (!name.trim()) {
      setError("আপনার নাম লিখুন।");
      return;
    }

    if (!numericAge || numericAge < 1 || numericAge > 120) {
      setError("সঠিক বয়স লিখুন।");
      return;
    }

    const savedUser = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");

    const updatedUser = {
      ...savedUser,
      phone,
      name: name.trim(),
      age: String(numericAge),
      updatedAt: new Date().toISOString()
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedUser));
    setMessage("প্রোফাইল আপডেট হয়েছে।");
  }

  function handleReset() {
    localStorage.removeItem(STORAGE_KEY);
    setScreen("signup");
    setPhone("");
    setPassword("");
    setConfirmPassword("");
    setName("");
    setAge("");
    setMessage("");
    setError("");
  }

  return (
    <main className="page">
      <section className="layout">
        <div className="hero-card">
          <div className="icon-box">
            <ShieldCheck size={34} />
          </div>

          <h1>Simple Phone Signup</h1>

          <p>
            ইউজার ফোন নম্বর ও পাসওয়ার্ড দিয়ে অ্যাকাউন্ট খুলবে। এরপর ড্যাশবোর্ডে নিজের নাম ও বয়স আপডেট করতে পারবে।
          </p>

          <div className="progress-card">
            <span>Profile completion</span>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${profileCompletion}%` }} />
            </div>
            <strong>{profileCompletion}% complete</strong>
          </div>
        </div>

        <div className="form-card">
          {message && <div className="alert success">{message}</div>}
          {error && <div className="alert error">{error}</div>}

          {screen === "signup" ? (
            <form onSubmit={handleSignup}>
              <div className="form-header">
                <h2>Create account</h2>
                <p>ফোন নম্বর দিয়ে বেসিক সাইনআপ করুন।</p>
              </div>

              <label>
                <span>Phone number</span>
                <div className="input-box">
                  <Phone size={20} />
                  <input
                    value={phone}
                    onChange={(event) => setPhone(cleanPhone(event.target.value))}
                    placeholder="017XXXXXXXX"
                  />
                </div>
              </label>

              <label>
                <span>Password</span>
                <div className="input-box">
                  <Lock size={20} />
                  <input
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    type="password"
                    placeholder="Minimum 6 characters"
                  />
                </div>
              </label>

              <label>
                <span>Confirm password</span>
                <div className="input-box">
                  <Lock size={20} />
                  <input
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    type="password"
                    placeholder="Type password again"
                  />
                </div>
              </label>

              <button type="submit" className="primary-btn">Sign up</button>

              <p className="note">
                Demo note: এখানে password browser localStorage-এ save হচ্ছে। Real production app-এ password অবশ্যই server-side hash করে database-এ রাখতে হবে।
              </p>
            </form>
          ) : (
            <form onSubmit={handleProfileUpdate}>
              <div className="dashboard-header">
                <div className="form-header">
                  <h2>Dashboard</h2>
                  <p>আপনার প্রোফাইল তথ্য আপডেট করুন।</p>
                </div>

                <button type="button" className="secondary-btn" onClick={handleReset}>
                  <LogOut size={18} />
                  Reset
                </button>
              </div>

              <div className="signed-card">
                <span>Signed in with</span>
                <strong>{phone}</strong>
              </div>

              <label>
                <span>Your name</span>
                <div className="input-box">
                  <User size={20} />
                  <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="আপনার নাম লিখুন"
                  />
                </div>
              </label>

              <label>
                <span>Age</span>
                <div className="input-box">
                  <Calendar size={20} />
                  <input
                    value={age}
                    onChange={(event) => setAge(event.target.value.replace(/[^0-9]/g, "").slice(0, 3))}
                    placeholder="আপনার বয়স"
                    inputMode="numeric"
                  />
                </div>
              </label>

              <button type="submit" className="primary-btn">
                <Save size={20} />
                Update profile
              </button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
