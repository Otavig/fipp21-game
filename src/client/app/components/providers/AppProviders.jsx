"use client";

import { AntdRegistry } from "@ant-design/nextjs-registry";
import { ConfigProvider, theme } from "antd";
import ptBR from "antd/locale/pt_BR";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/app/context/AuthContext";
import { DesempenhoProvider } from "@/app/hooks/useDesempenho";


const tema = {
  algorithm: theme.darkAlgorithm,
  token: {
    colorPrimary: "#c9ff4f",
    colorInfo: "#59f0d2",
    colorSuccess: "#a6e03a",
    colorWarning: "#e0b862",
    colorError: "#ff5d4d",
    colorTextBase: "#f5eedd",
    colorBgBase: "#031a17",
    colorBgContainer: "rgba(2, 16, 14, 0.55)",
    colorBgElevated: "#0b3d35",
    colorBorder: "rgba(224, 184, 98, 0.32)",
    borderRadius: 12,
    controlHeight: 46,
    fontFamily: "var(--fonte-texto), system-ui, sans-serif",
  },
  components: {
    Button: { primaryColor: "#031a17", fontWeight: 700 },
    Input: { activeShadow: "0 0 0 3px rgba(201,255,79,.18)" },
    Form: { labelColor: "rgba(245,238,221,.78)" },
  },
};

export default function AppProviders({ children }) {
  return (
    <AntdRegistry>
      <ConfigProvider theme={tema} locale={ptBR}>
        <DesempenhoProvider>
        <AuthProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: "#0b3d35",
                color: "#f5eedd",
                border: "1px solid rgba(224,184,98,.4)",
              },
            }}
          />
        </AuthProvider>
        </DesempenhoProvider>
      </ConfigProvider>
    </AntdRegistry>
  );
}
