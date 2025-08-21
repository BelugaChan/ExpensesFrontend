import { Component } from "react";
import type { IGetExpense } from '../types/getExpense.type'
import type { IDeleteExpense } from '../types/deleteExpense.type'
import  ExpenseService  from '../services/expense.servise'

import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';


ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

type Props = object;

type State = {
    expenses: Array<IGetExpense>,
    currentExpense: IGetExpense | null,
    currentIndex: number,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    chartData: any
};

export default class ExpensesList extends Component<Props, State>{
    constructor(props: Props){
        super(props)
        this.state = {
            expenses: [],
            currentExpense: null,
            currentIndex: -1,
            chartData: {
                labels: [],
                datasets: []
            }
        }

        this.getExpenses = this.getExpenses.bind(this);
        this.refreshList = this.refreshList.bind(this);
        this.setActiveExpense = this.setActiveExpense.bind(this);
        this.deleteExpense = this.deleteExpense.bind(this);
        this.generateChartData = this.generateChartData.bind(this);
    }
    
  chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Расходы за последние 30 дней',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Сумма ($)'
        }
      },
      x: {
        title: {
          display: true,
          text: 'Дата'
        }
      }
    }
  };

    generateChartData(expenses: IGetExpense[]) {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const lastMonthExpenses = expenses.filter(expense => 
            new Date(expense.created) >= thirtyDaysAgo
        );

        const dailyData: { [key: string]: number[] } = {};//словарь

        lastMonthExpenses.forEach(expense => {
            const date = new Date(expense.created).toLocaleDateString();
            if (!dailyData[date]) dailyData[date] = [];
            dailyData[date].push(expense.amount);
        });

        const chartLabels = Object.keys(dailyData).sort();//массив ключей словаря
        const averageAmounts = chartLabels.map(date => {
            const amounts = dailyData[date];
            return amounts.reduce((sum, amount) => sum + amount, 0) / amounts.length;
        });

        return {
            labels: chartLabels,
            datasets: [
            {
                label: 'Средние расходы за день',
                data: averageAmounts,
                borderColor: 'rgb(75, 192, 192)',
                backgroundColor: 'rgba(75, 192, 192, 0.2)',
                tension: 0.1,
                fill: true
            }
            ]
        };
        }

    componentDidUpdate(prevState: State) {//вызов метода при изменении состояния
        if (prevState.expenses !== this.state.expenses
        ) {
            const newChartData = this.generateChartData(this.state.expenses);

            if (JSON.stringify(newChartData) !== JSON.stringify(this.state.chartData)) {
                this.setState({ chartData: newChartData });
            }
        }
    }

    getExpenses(){
        ExpenseService.getAll()
            .then((response) => {
                this.setState({
                    expenses: response.data
                });
            })
            .catch((e: Error) => {
                console.log(e);
            });
    }

    refreshList(){
        this.getExpenses();
        this.setState({
            currentIndex: -1,
            currentExpense: null
        })
    }

    setActiveExpense(expense: IGetExpense, index: number){
        this.setState({
            currentExpense: expense,
            currentIndex: index
        })
    }

    deleteExpense(expense: IDeleteExpense){
        ExpenseService.delete(expense)
            .then(() => {
                this.refreshList();
            })
            .catch((e: Error) => {
                console.log(e);
            })
    }

    render(){
        const {expenses, currentExpense, currentIndex, chartData} = this.state;

        return (
            <div className="container">
                <div className="row mb-4">
                    <div className="col-12">
                        <div className="card">
                        <div className="card-header">
                            <h4>Анализ расходов</h4>
                        </div>
                        <div className="card-body">
                            {chartData.labels.length > 0 ? (
                            <Line data={chartData} options={this.chartOptions} />
                            ) : (
                            <p className="text-muted">Нет данных для отображения графика</p>
                            )}
                        </div>
                        </div>
                    </div>
                </div>

                <div className="row">
                    <div className="col-md-6">
                        <h3>Expenses List</h3>
                        <ul className="list-group">
                            {expenses.length === 0 ? (
                                <li className="list-group-item">No expenses found</li>
                            ) : (
                                expenses.map((expense, index) => (
                                    <li 
                                        key={expense.id} 
                                        className={`list-group-item ${index === currentIndex ? 'active' : ''}`}
                                        onClick={() => this.setActiveExpense(expense, index)}
                                        style={{ cursor: 'pointer' }}
                                    >
                                        <div className="d-flex justify-content-between align-items-center">
                                            <span>{expense.description}</span>
                                            <span className="badge bg-primary rounded-pill">
                                                ${expense.amount.toFixed(2)}
                                            </span>
                                        </div>
                                        <small className="text-muted">
                                            {new Date(expense.created).toLocaleDateString()}
                                        </small>
                                    </li>
                                ))
                            )}
                        </ul>
                    </div>

                    <div className="col-md-6">
                        {currentExpense ? (
                            <div className="card">
                                <div className="card-header">
                                    <h4>Expense Details</h4>
                                </div>
                                <div className="card-body">
                                    <div className="mb-3">
                                        <label className="form-label"><strong>Description:</strong></label>
                                        <p className="form-control-plaintext">{currentExpense.description}</p>
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label"><strong>Amount:</strong></label>
                                        <p className="form-control-plaintext">${currentExpense.amount.toFixed(2)}</p>
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label"><strong>Date:</strong></label>
                                        <p className="form-control-plaintext">
                                            {new Date(currentExpense.created).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label"><strong>ID:</strong></label>
                                        <p className="form-control-plaintext">{currentExpense.id}</p>
                                    </div>
                                    <button
                                        className="btn btn-danger"
                                        onClick={() => this.deleteExpense({ id: currentExpense.id })}
                                    >
                                        Delete Expense
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="alert alert-info">
                                <p>Please click on an expense to see details</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="row mt-3">
                    <div className="col-12">
                        <button 
                            className="btn btn-secondary"
                            onClick={this.refreshList}
                        >
                            Refresh List
                        </button>
                    </div>
                </div>
            </div>
        )
    }
}