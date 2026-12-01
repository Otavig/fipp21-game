import { Card } from 'antd'

export default function salaCard(props){
    return(
        <div>
            <Card size='small' title={props.salNome} style={{width:300}}>
                <p>{props.salId}</p>
                <p>{props.salStatus}</p>
                <p>{props.status}</p>
            </Card>
        </div>
    )
}