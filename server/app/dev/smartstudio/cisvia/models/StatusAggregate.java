package dev.smartstudio.cisvia.models;

import io.ebean.annotation.Sql;
import lombok.Getter;
import lombok.Setter;

import javax.persistence.Entity;

@Entity
@Getter
@Setter
@Sql
public class StatusAggregate {
	private long status;
	private long count;

	public StatusAggregate(long status, long count) {
		this.status = status;
		this.count = count;
	}

	@Override
	// @formatter:off
	public String toString() {
		return "StatusAggregate{" +
 				"status=" + status +
 				", count=" + count + '}';
	}
}
