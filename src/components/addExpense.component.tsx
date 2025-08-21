import { Component, type ChangeEvent } from "react";
import ExpenseService from '../services/expense.servise';
import type { IAddExpense } from '../types/index';

type Props = object;

type State = IAddExpense & {
  submitted: boolean
};

export default class AddExpense extends Component<Props, State>{
    constructor(props: Props){
        super(props);
        this.state = {
            description: '',
            amount: 0,
            submitted: false
        }

        this.onChangeDescription = this.onChangeDescription.bind(this);
        this.onChangeAmount = this.onChangeAmount.bind(this);
        this.saveExpense = this.saveExpense.bind(this);
        this.newExpense = this.newExpense.bind(this);
    }

    onChangeDescription(e: ChangeEvent<HTMLInputElement>){
        this.setState({
            description: e.target.value
        })
    }

    onChangeAmount(e: ChangeEvent<HTMLInputElement>){

        const amount = parseFloat(e.target.value)

        this.setState({
            amount: isNaN(amount) ? 0 : amount
        })
    }

    saveExpense(){
        const data: IAddExpense = {
            description: this.state.description,
            amount: this.state.amount
        }

        ExpenseService.create(data)
            .then(() => 
                this.setState({
                    submitted: true
                })
            ).catch((e: Error) =>{
                console.log(e)
            })
    }

    newExpense(){
        this.setState({
            description: "",
            amount: 0,
            submitted: false
        });
    }

    render() {
        const { submitted, description, amount } = this.state;

        return (
            <div className="submit-form">
                {submitted ? (
                    <div>
                        <h4>Expense added successfully!</h4>
                        <button className="btn btn-success" onClick={this.newExpense}>
                            Add Another
                        </button>
                    </div>
                ) : (
                    <div>
                        <div className="form-group">
                            <label htmlFor="description">Description</label>
                            <input
                                type="text"
                                className="form-control"
                                id="description"
                                required
                                value={description}
                                onChange={this.onChangeDescription}
                                name="description"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="amount">Amount</label>
                            <input
                                type="number"
                                step="0.01"
                                className="form-control"
                                id="amount"
                                required
                                value={amount}
                                onChange={this.onChangeAmount}
                                name="amount"
                            />
                        </div>

                        <button onClick={this.saveExpense} className="btn btn-success">
                            Submit
                        </button>
                    </div>
                )}
            </div>
        );
    }
}