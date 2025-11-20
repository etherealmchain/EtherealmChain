class Transaction {
  constructor(sender, receiver, amount) {
    this.sender = sender;
    this.receiver = receiver;
    this.amount = amount;
  }
  to_dict() { return {sender: this.sender, receiver: this.receiver, amount: this.amount}; }
}

class Blockchain {
  constructor() {
    this.chain = [];
    this.pending_transactions = [];
    this.difficulty = 4;
    this.mining_reward = 50;
    this.balances = {};
    this.create_block(1, '0');
  }

  create_block(proof, previous_hash) {
    const coinbase = new Transaction("coinbase", "miner", this.mining_reward);
    const block = {
      index: this.chain.length + 1,
      timestamp: Date.now(),
      proof: proof,
      previous_hash: previous_hash,
      transactions: [coinbase.to_dict(), ...this.pending_transactions.map(t => t.to_dict())]
    };
    this.chain.push(block);
    this.update_balances(block);
    this.pending_transactions = [];
    return block;
  }

  update_balances(block) {
    block.transactions.forEach(tx => {
      if (tx.sender !== "coinbase") {
        this.balances[tx.sender] = (this.balances[tx.sender] || 0) - tx.amount;
      }
      this.balances[tx.receiver] = (this.balances[tx.receiver] || 0) + tx.amount;
    });
  }

  create_transaction(sender, receiver, amount) {
    if (sender !== "coinbase" && (this.balances[sender] || 0) < amount) {
      throw new Error("Insufficient balance");
    }
    this.pending_transactions.push(new Transaction(sender, receiver, amount));
  }

  get_previous_block() { return this.chain[this.chain.length - 1]; }

  proof_of_work(previous_proof) {
    let new_proof = 1;
    while (true) {
      const hash = CryptoJS.SHA256((new_proof**2 - previous_proof**2) + "").toString();
      if (hash.substr(0, this.difficulty) === '0'.repeat(this.difficulty)) {
        return new_proof;
      }
      new_proof++;
    }
  }

  hash(block) {
    const blockString = JSON.stringify(block, Object.keys(block).sort());
    return CryptoJS.SHA256(blockString).toString();
  }

  get_balance(address) {
    return (this.balances[address] || 0).toFixed(3);
  }
}
