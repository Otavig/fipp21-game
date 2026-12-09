import RodadaEntity from "../entities/rodadaEntity.js"

export default class RodadaRepository{
    #cnn

    constructor(database){
        this.#cnn = database
    }

    async listarPorSala(sala){
        let sql = 'select * from tb_rodada where sal_id = ?'
        let rows = await this.#cnn.query(sql,[sala])
        let lista = []
        for(let r of rows){
            lista.push(RodadaEntity.toMap(r))
        }
        return lista
    }
}
