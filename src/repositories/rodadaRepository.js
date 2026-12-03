import Database from "../db/database"
import RodadaEntity from "../entities/rodadaEntity"

export default class RodadaRepository{
    #cnn

    constructor(){
        this.#cnn = new Database()
    }

    async listarPorSala(sala){
        let sql = 'select * from tb_rodada where sal_id = ?'
        let rows = await this.#cnn.ExecutaComando(sql,[sala])
        let lista = []
        for(let r of rows){
            lista.push(RodadaEntity.toMap(r))
        }
        return lista
    }
}