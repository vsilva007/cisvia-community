package dev.smartstudio.cisvia.security;

import io.ebean.Ebean;
import io.ebean.Transaction;

public final class OperationTransaction implements AutoCloseable {
    private final Transaction transaction;
    public OperationTransaction() {
        transaction = DemoActionCreator.inDemoRequest() ? null : Ebean.getServer("default").beginTransaction();
    }
    public void commit() { if (transaction != null) transaction.commit(); }
    public void close() { if (transaction != null) transaction.close(); }
}
