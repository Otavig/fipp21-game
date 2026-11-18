'use client'

import { Form, Input, Button } from "antd";
import { useRef } from "react";

export default function CriarSalaPage() {

    const nomeSala = useRef(null);

    function criarSala() {

    }

    return (
        <div style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            minHeight: "100vh",
            padding: "16px"
        }}>
            <Form
                layout="vertical"
                style={{ width: "100%", maxWidth: "400px" }}
                onFinish={criarSala}
            >
                <Form.Item 
                    label="Teste"
                    rules={[{required: true, message: "Por favor, insira o nome da sala"}]}
                    >
                    <Input
                        ref={nomeSala}
                        placeholder="Ex: Jogo com amigos"
                        style={{ padding: "10px" }}
                    />
                </Form.Item>

                <Button htmlType="submit">
                    Criar sala
                </Button>
            </Form>
        </div>
    );
}