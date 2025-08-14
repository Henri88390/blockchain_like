import sha256 from "crypto-js/sha256";
import { EventEmitter } from "stream";
import { BlockShape } from "../types/Block";
import { Transaction } from "../types/Transaction";

export class Blockchain {
  private blocks: BlockShape[];
  private totalBalance: number;
  private eventEmitter?: EventEmitter;
  private defaultEventName: string;
  private eventNames?: string[];
  constructor(
    firstBlock: BlockShape,
    eventEmitter?: EventEmitter,
    eventNames?: string[]
  ) {
    this.blocks = [];
    this.blocks.push(firstBlock);
    this.totalBalance = 0;
    this.eventEmitter = eventEmitter;
    this.eventNames = eventNames;
    this.defaultEventName = "transactionCreated";
  }

  getLastBlock() {
    return this.blocks[this.blocks.length - 1];
  }

  addTransaction(transaction: Transaction) {
    const previousHash = this.blocks[this.blocks.length - 1].hash;
    const block: BlockShape = {
      data: transaction,
      timestamp: new Date().getUTCMinutes(),
      hash: sha256(transaction.timestamp + previousHash).toString(), //should contain info about the current transaction, based on previous hash
      previousHash,
    };
    this.blocks.push(block);
    this.totalBalance += transaction.amount;
    if (this.eventNames === undefined || this.eventNames?.length === 0) {
      this.eventEmitter?.emit(this.defaultEventName, block);
    } else {
      this.eventNames?.forEach((eventName) =>
        this.eventEmitter?.emit(eventName, block)
      );
    }
  }

  getEventEmitter() {
    return this.eventEmitter;
  }

  getBalance() {
    return this.totalBalance;
  }
}
