'use client'
import ApiClient from "@/app/apiClient"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation";
import { Card, Button, Spin } from 'antd'

export default function salasListar(){
    const [salas,setSalas] = useState([])
    const [loading,setLoading] = useState(true)
    const router = new useRouter()

    async function carregarSalas() {
        let s = await ApiClient.get('/sala/lista-usu');
        if(s){
            setSalas(s);
            setLoading(false);
        }
    }

    useEffect(() => {
        carregarSalas();
    },[])

    return(
        <div>
        {
            carregando ?
            <div style={{justifyContent:'center', padding:40}}>
                <Spin size='large'/>
            </div> 
            :
            <div>Carregando...</div>
        }
        {
            salas.map((value,index) => {
                return <div key={index}>
                    <salaCard props={value}/>
                </div>
            })
        }
            <div>
                <Card size='small' style={{width:300}}>
                    <Button onclick={() => {router.replace('/sala/criar')}} >Criar Nova Sala</Button>
                    <Button>Entrar Em Sala</Button>
                </Card>
            </div>
        </div>
    )
}
