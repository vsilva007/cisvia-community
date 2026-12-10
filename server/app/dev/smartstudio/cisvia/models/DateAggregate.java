package dev.smartstudio.cisvia.models;

import io.ebean.annotation.Sql;
import lombok.Getter;
import lombok.Setter;

import javax.persistence.Entity;
import java.util.Date;

@Entity
@Getter
@Setter
@Sql
public class DateAggregate {
	private Date date;
	private long count;

	public DateAggregate(Date date, long count) {
		this.date = date;
		this.count = count;
	}

	@Override
	// @formatter:off
	public String toString() {
		return "DateAggregate{" +
 				"date=" + date +
 				", count=" + count + '}';
	}
}
