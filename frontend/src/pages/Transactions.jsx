
import { useApp, formatMoney } from "../context/AppContext";

function Transactions() {
  const {
    transactions,
    loadingTransactions,
    transactionError,
    totalSaved,
  } = useApp();

  return (
    <section className="page-panel">
      <div className="panel-heading">
        <div>
          <h2>Transaction History</h2>
          <p>View all your saving deposits.</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card main-stat">
          <p>Total Deposits</p>
          <h2>{formatMoney(totalSaved)}</h2>
          <span>Your total savings</span>
        </div>

        <div className="stat-card">
          <p>Number of Transactions</p>
          <h2>{transactions.length}</h2>
          <span>All recorded deposits</span>
        </div>
      </div>

      <div className="panel">
        <div className="panel-heading">
          <h3>All Transactions</h3>
        </div>

        {loadingTransactions ? (
          <p>Loading transactions...</p>
        ) : transactionError ? (
          <p className="auth-error">{transactionError}</p>
        ) : transactions.length === 0 ? (
          <div className="empty-state">
            <h3>No Transactions Yet</h3>
            <p>Your deposits will appear here when you start saving.</p>
          </div>
        ) : (
          <div className="transactions-list">
            {transactions.map((transaction) => (
              <div
                className="transaction-item"
                key={transaction.id}
              >
                <div className="transaction-icon">
                  {transaction.icon}
                </div>

                <div className="transaction-details">
                  <strong>{transaction.name}</strong>
                  <p>{transaction.date}</p>
                  {transaction.note && <small>{transaction.note}</small>}
                </div>

                <strong className="transaction-amount">
                  +{formatMoney(transaction.amount)}
                </strong>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default Transactions;
