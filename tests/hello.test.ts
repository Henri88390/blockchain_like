import { EventEmitter } from "stream";
import { Blockchain } from "../src/services/blockchainService";
import { BlockShape } from "../src/types/Block";
import { Transaction } from "../src/types/Transaction";

export function areTransactionsEqual(t1: Transaction, t2: Transaction) {
  return (
    t1.amount === t2.amount &&
    t1.from === t2.from &&
    t1.timestamp === t2.timestamp &&
    t1.to === t2.to
  );
}

describe("blockchain", () => {
  it("should add a transaction", () => {
    const firstblock: BlockShape = {
      timestamp: 233,
      data: {
        from: "1",
        to: "2",
        amount: 200,
        timestamp: 2,
      },
      previousHash: "erererer",
      hash: "ddfdfd",
    };
    const blockchain = new Blockchain(firstblock);

    const newTransactionToBeAdded: Transaction = {
      from: "1",
      to: "2",
      amount: 344,
      timestamp: 3,
    };
    blockchain.addTransaction(newTransactionToBeAdded);

    const newBlock = blockchain.getLastBlock();

    expect(areTransactionsEqual(newBlock.data, newTransactionToBeAdded)).toBe(
      true
    );

    const addedBlock = blockchain.getLastBlock();
    expect(firstblock.hash === addedBlock.previousHash);
  });

  it("should add a transaction and get the balance", () => {
    const firstblock: BlockShape = {
      timestamp: 233,
      data: {
        from: "1",
        to: "2",
        amount: 200,
        timestamp: 2,
      },
      previousHash: "erererer",
      hash: "ddfdfd",
    };
    const blockchain = new Blockchain(firstblock);

    const newTransactionToBeAdded: Transaction = {
      from: "1",
      to: "2",
      amount: 344,
      timestamp: 3,
    };
    blockchain.addTransaction(newTransactionToBeAdded);

    expect(
      firstblock.data.amount + newTransactionToBeAdded.amount ===
        blockchain.getBalance()
    );
  });

  it("should emit an event when adding a transaction", () => {
    const firstblock: BlockShape = {
      timestamp: 233,
      data: {
        from: "1",
        to: "2",
        amount: 200,
        timestamp: 2,
      },
      previousHash: "erererer",
      hash: "ddfdfd",
    };
    const eventEmitter = new EventEmitter();
    const blockchain = new Blockchain(firstblock, eventEmitter);

    const newTransactionToBeAdded: Transaction = {
      from: "1",
      to: "2",
      amount: 344,
      timestamp: 3,
    };
    const eventEmitterFromClass = blockchain.getEventEmitter();

    const mockFunction = jest.fn();
    eventEmitterFromClass?.on("transactionCreated", mockFunction);
    blockchain.addTransaction(newTransactionToBeAdded);

    expect(mockFunction).toHaveBeenCalled();
  });

  it("should emit custom events when different users are adding a transaction", () => {
    //4 users
    //user 1
    const eventNamesUser1 = ["user1", "user2"];
    const firstblockUser1: BlockShape = {
      timestamp: 233,
      data: {
        from: "1",
        to: "2",
        amount: 200,
        timestamp: 2,
      },
      previousHash: "erererer",
      hash: "ddfdfd",
    };
    const eventEmitterUser1 = new EventEmitter();
    const blockchainUser1 = new Blockchain(
      firstblockUser1,
      eventEmitterUser1,
      eventNamesUser1
    );

    // user 2
    const eventNamesUser2 = ["user3", "user4"];
    const firstblockUser2: BlockShape = {
      timestamp: 233,
      data: {
        from: "1",
        to: "2",
        amount: 200,
        timestamp: 2,
      },
      previousHash: "erererer",
      hash: "ddfdfd",
    };
    const eventEmitterUser2 = new EventEmitter();
    const blockchainUser2 = new Blockchain(
      firstblockUser2,
      eventEmitterUser2,
      eventNamesUser2
    );

    const newTransactionToBeAddedUser1: Transaction = {
      from: "1",
      to: "2",
      amount: 344,
      timestamp: 3,
    };
    const newTransactionToBeAddedUser2: Transaction = {
      from: "3",
      to: "5",
      amount: 445,
      timestamp: 3,
    };
    const eventEmitterUser1FromClass = blockchainUser1.getEventEmitter();
    const eventEmitterUser2FromClass = blockchainUser2.getEventEmitter();

    const mockFunction1 = jest.fn();
    const mockFunction2 = jest.fn();

    eventEmitterUser1FromClass?.on(eventNamesUser1[0], mockFunction1);
    eventEmitterUser2FromClass?.on(eventNamesUser2[1], mockFunction2);

    blockchainUser1.addTransaction(newTransactionToBeAddedUser1);
    blockchainUser2.addTransaction(newTransactionToBeAddedUser2);

    expect(mockFunction1).toHaveBeenCalled();
    expect(mockFunction2).toHaveBeenCalled();
  });
});
