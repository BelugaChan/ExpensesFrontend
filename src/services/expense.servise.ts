import http from '../http-common';
import type { IAddExpense, IDeleteExpense, IGetExpense } from '../types/index'

class ExpenseService{
    getAll(){
        return http.get<Array<IGetExpense>>("/expense/getExpenses")
    }

    create(data: IAddExpense){
        return http.post("/expense/addExpense", data)
    }

    delete(data: IDeleteExpense){
        return http.delete("/expense/deleteExpense", {
            data: data
        })
    }
}

export default new ExpenseService();