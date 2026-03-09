import React, { useState, useEffect } from "react";

const CARD_LOGOS = [
  { src: "https://img.icons8.com/color/48/000000/amex.png", alt: "Amex" },
  { src: "https://img.icons8.com/color/48/000000/discover.png", alt: "Discover" },
  { src: "https://img.icons8.com/color/48/000000/mastercard.png", alt: "Mastercard" },
  { src: "https://img.icons8.com/color/48/000000/visa.png", alt: "Visa" },
];

type AuthData = { clientKey: string; apiLoginID: string };
type CardData = { cardNumber: string; month: string; year: string };
type FormFields = {
  last_four: string;
  first_name: string;
  exp_month: string;
  exp_year: string;
  address: string;
  city: string;
  state: string;
  zipcode: string;
};
type Errors = Partial<Record<keyof FormFields | "cardNumber", string>>;

declare global {
  interface Window {
    Accept: any;
    ReactNativeWebView?: { postMessage: (msg: string) => void };
    setAuthData?: (clientKey: string, apiLoginID: string) => void;
  }
}

const initialFields: FormFields & { cardNumber: string; makePrimary: boolean } = {
  last_four: "",
  cardNumber: "",
  first_name: "",
  exp_month: "",
  exp_year: "",
  address: "",
  city: "",
  state: "",
  zipcode: "",
  makePrimary: false,
};

const AddCreditCard: React.FC<{ authData?: AuthData }> = ({ authData: propAuthData }) => {
  const [fields, setFields] = useState(initialFields);
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const [authData, setAuthData] = useState<AuthData | null>(propAuthData || null);

  useEffect(() => {
    document.body.style.margin = "0";
    document.body.style.padding = "0";

    if (!window.Accept) {
      const script = document.createElement("script");
      script.src = "https://jstest.authorize.net/v1/Accept.js";
      script.async = true;
      document.body.appendChild(script);
    }

    const viewport = document.querySelector('meta[name="viewport"]');
    if (viewport) {
      viewport.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'viewport';
      meta.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no';
      document.head.appendChild(meta);
    }

    window.setAuthData = (clientKey: string, apiLoginID: string) => {
      setAuthData({ clientKey, apiLoginID });
      console.log('Auth data received:', { clientKey, apiLoginID });
    };

    return () => {
      delete window.setAuthData;
    };
  }, []);
  useEffect(() => {
    const style = document.createElement("style");
    style.innerHTML = `
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFields((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const capitalize = (str: string) => str.charAt(0).toUpperCase() + str.slice(1);
  const validate = (): boolean => {
    const required: (keyof typeof fields)[] = [
      "cardNumber",
      "first_name",
      "exp_month",
      "exp_year",
      "address",
      "city",
      "state",
      "zipcode",
    ];
    let newErrors: Errors = {};
    required.forEach((name) => {
      const value = fields[name]?.toString().trim();
      if (!value) {
        newErrors[name] = capitalize(`${name.replace(/_/g, " ")} is required.`);
      } else if (
        ["exp_month", "exp_year", "zipcode", "cardNumber"].includes(name) &&
        !/^\d+$/.test(value)
      ) {
        newErrors[name] = capitalize(`Only numbers allowed in ${name.replace(/_/g, " ")}.`);
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    if (!validate()) return;

    if (!authData) {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          error: "Payment authorization data not set. Please try again later."
        }));
      } else {
        alert("Payment authorization data not set. Please try again later.");
      }
      return;
    }

    if (!window.Accept) {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          error: "Payment system not loaded. Please try again."
        }));
      } else {
        alert("Payment system not loaded. Please try again.");
      }
      return;
    }

    setLoading(true);

    const cardData: CardData = {
      cardNumber: fields.cardNumber.trim(),
      month: fields.exp_month.trim(),
      year: fields.exp_year.trim(),
    };

    window.Accept.dispatchData({ authData, cardData }, (response: any) => {
      setLoading(false);
      if (response.messages.resultCode === "Error") {
        const errorMessage = response.messages.message[0].text;
        setErrors((prev) => ({
          ...prev,
          cardNumber: errorMessage,
        }));
        if (window.ReactNativeWebView) {
          window.ReactNativeWebView.postMessage(JSON.stringify({
            error: errorMessage
          }));
        }
      } else {
        const formValues: FormFields = {
          last_four: cardData.cardNumber.slice(-4),
          first_name: fields.first_name.trim(),
          exp_month: cardData.month,
          exp_year: cardData.year,
          address: fields.address.trim(),
          city: fields.city.trim(),
          state: fields.state.trim(),
          zipcode: fields.zipcode.trim(),
        };
        const message = {
          opaqueData: response.opaqueData,
          makePrimary: fields.makePrimary,
          formFields: formValues,
        };
        if (window.ReactNativeWebView) {
          window.ReactNativeWebView.postMessage(JSON.stringify(message));
        } else {
          alert(
            "Token generated: " +
            message.opaqueData.dataValue +
            "\nMake Primary: " +
            message.makePrimary +
            "\nCard Holder: " +
            JSON.stringify(formValues)
          );
        }
      }
    });
  };

  return (
    <div style={{ background: "white", minHeight: "100vh", padding: "0", margin: "0" }}>
      <div
        style={{
          width: "100%",
          maxWidth: "100%",
          margin: "0",
          background: "white",
          padding: "0 8px",
          borderRadius: 0,
        }}
      >
        <div style={{ display: "flex", gap: 8, marginBottom: 10, marginTop: 0, paddingTop: 0 }}>
          {CARD_LOGOS.map((logo) => (
            <img key={logo.alt} src={logo.src} alt={logo.alt} style={{ height: 32 }} />
          ))}
        </div>

        <div style={{ marginBottom: 10 }}>
          <label style={labelStyle}>Card Number</label>
          <input
            type="text"
            name="cardNumber"
            placeholder="1234 5678 9012 3456"
            inputMode="numeric"
            maxLength={19}
            value={fields.cardNumber}
            onChange={handleInputChange}
            onCopy={e => e.preventDefault()}
            onCut={e => e.preventDefault()}
            onPaste={e => e.preventDefault()}
            style={{
              ...inputStyle,
              ...(errors.cardNumber ? errorInputStyle : {}),
            }}
          />
          {errors.cardNumber && (
            <div style={errorMessageStyle}>{errors.cardNumber}</div>
          )}
        </div>

        <div style={{ marginBottom: 10 }}>
          <label style={labelStyle}>Cardholder Name</label>
          <input
            type="text"
            name="first_name"
            placeholder="John Doe"
            value={fields.first_name}
            onChange={handleInputChange}
            style={{
              ...inputStyle,
              ...(errors.first_name ? errorInputStyle : {}),
            }}
          />
          {errors.first_name && (
            <div style={errorMessageStyle}>{errors.first_name}</div>
          )}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
          <div>
            <label style={labelStyle}>Month</label>
            <input
              type="text"
              name="exp_month"
              placeholder="MM"
              inputMode="numeric"
              maxLength={2}
              value={fields.exp_month}
              onChange={handleInputChange}
              style={{
                ...inputStyle,
                ...(errors.exp_month ? errorInputStyle : {}),
              }}
            />
            {errors.exp_month && (
              <div style={errorMessageStyle}>{errors.exp_month}</div>
            )}
          </div>
          <div>
            <label style={labelStyle}>Year</label>
            <input
              type="text"
              name="exp_year"
              placeholder="YYYY"
              inputMode="numeric"
              maxLength={4}
              value={fields.exp_year}
              onChange={handleInputChange}
              style={{
                ...inputStyle,
                ...(errors.exp_year ? errorInputStyle : {}),
              }}
            />
            {errors.exp_year && (
              <div style={errorMessageStyle}>{errors.exp_year}</div>
            )}
          </div>
        </div>

        <div style={{ marginBottom: 10 }}>
          <label style={labelStyle}>Street Address</label>
          <input
            type="text"
            name="address"
            placeholder="Street Address"
            value={fields.address}
            onChange={handleInputChange}
            style={{
              ...inputStyle,
              ...(errors.address ? errorInputStyle : {}),
            }}
          />
          {errors.address && (
            <div style={errorMessageStyle}>{errors.address}</div>
          )}
        </div>

        <div style={{ marginBottom: 10 }}>
          <label style={labelStyle}>City</label>
          <input
            type="text"
            name="city"
            placeholder="City"
            value={fields.city}
            onChange={handleInputChange}
            style={{
              ...inputStyle,
              ...(errors.city ? errorInputStyle : {}),
            }}
          />
          {errors.city && <div style={errorMessageStyle}>{errors.city}</div>}
        </div>

        <div style={{ marginBottom: 10 }}>
          <label style={labelStyle}>State</label>
          <input
            type="text"
            name="state"
            placeholder="State"
            value={fields.state}
            onChange={handleInputChange}
            style={{
              ...inputStyle,
              ...(errors.state ? errorInputStyle : {}),
            }}
          />
          {errors.state && <div style={errorMessageStyle}>{errors.state}</div>}
        </div>

        <div style={{ marginBottom: 10 }}>
          <label style={labelStyle}>ZIP</label>
          <input
            type="text"
            name="zipcode"
            placeholder="Zip code"
            inputMode="numeric"
            maxLength={10}
            value={fields.zipcode}
            onChange={handleInputChange}
            style={{
              ...inputStyle,
              ...(errors.zipcode ? errorInputStyle : {}),
            }}
          />
          {errors.zipcode && (
            <div style={errorMessageStyle}>{errors.zipcode}</div>
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10, marginBottom: 4 }}>
          <input
            type="checkbox"
            id="makePrimary"
            name="makePrimary"
            checked={fields.makePrimary}
            onChange={handleInputChange}
            style={{
              width: 16,
              height: 16,
              cursor: "pointer",
              accentColor: fields.makePrimary ? "#1e88e5" : undefined,
              backgroundColor: fields.makePrimary ? "#1e88e5" : undefined,
              border: "1px solid #d1d5db",
              borderRadius: 0
            }}
          />
          <label htmlFor="makePrimary" style={{ margin: 0, fontSize: 14, fontWeight: 500, cursor: "pointer" }}>
            Make Primary
          </label>
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={loading}
          style={buttonStyle}
        >
          Save
        </button>
      </div>

      {loading && (
        <div style={loaderOverlayStyle}>
          <div style={loaderStyle}></div>
        </div>
      )}
    </div>
  );
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 15,
  fontWeight: 600,
  color: "#000",
  marginBottom: 3,
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "7px 10px",
  border: "1px solid #d1d5db",
  borderRadius: 0,
  fontSize: 14,
  fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  boxSizing: "border-box",
};

const errorInputStyle: React.CSSProperties = {
  borderColor: "#dc2626",
};

const errorMessageStyle: React.CSSProperties = {
  color: "#dc2626",
  fontSize: 14,
  marginTop: 0,
};

const buttonStyle: React.CSSProperties = {
  width: "40%",
  marginTop: 8,
  marginBottom: 20,
  padding: 9,
  backgroundColor: "#1e88e5",
  color: "white",
  fontSize: 15,
  fontWeight: 500,
  border: "none",
  borderRadius: 0,
  cursor: "pointer",
  display: "block",
  marginLeft: "auto",
  marginRight: "auto",
};

const loaderOverlayStyle: React.CSSProperties = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100vw",
  height: "100vh",
  background: "rgba(255,255,255,0.8)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 9999,
};

const loaderStyle: React.CSSProperties = {
  border: "4px solid #f3f3f3",
  borderTop: "4px solid #1e88e5",
  borderRadius: "50%",
  width: 40,
  height: 40,
  animation: "spin 0.8s linear infinite",
};

export default AddCreditCard;