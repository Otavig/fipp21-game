'use client'

import ApiClient from "@/app/apiClient";
import { Form, Input, Button } from "antd";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import toast from "react-hot-toast";

export default function CriarSalaPage() {

    const nomeSala = useRef(null);

    const router = new useRouter();

    async function criarSala() {
        try {
            await ApiClient.post(`/sala&nome=${nomeSala.current.input.value}`);

            toast.success("Sala criada com sucesso!");    

            // Todo: Implementar o replace de navegação para pagina de listagem de salas!!!!!!!!!!
            router.replace("/sala/listar");

        } catch(err) {
            toast.error("Ocorreu um erro ao criar a sala!");
        }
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