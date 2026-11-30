import ApiClient from "@/app/apiClient"
import { useEffect, useState } from "react"
import { Card, Button } from 'antd'
import salaCard from "@/app/components/salaCard"

export default function salasListar(){
    const [salas,setSalas] = useState([])

    async function carregarSalas() {
        let s = await ApiClient.get('/sala/lista-usu')
        if(s) setSalas(s)
    }

    useEffect(() => {
        carregarSalas()
    },[])

    return(
        <div>
        {
            salas.map((value,index) => {
                return <div key={index}>
                    <salaCard props={value}/>
                </div>
            })
        }
            <div>
                <Card size='small' style={{width:300}}>
                    <Button>Criar Nova Sala</Button>
                    <Button>Entrar Em Sala</Button>
                </Card>
            </div>
        </div>
    )
}