package dev.smartstudio.cisvia.models;

import io.ebean.annotation.Sql;
import lombok.Getter;
import lombok.Setter;

import javax.persistence.Entity;

@Entity
@Getter
@Setter
@Sql
public class SummaryDate {
	private String date;

	public SummaryDate(String date) {
		this.date = date;
	}

	@Override
	// @formatter:off
	public String toString() {
		return "SummaryDate{" +
 				"date='" + date + '\'' + '}';
	}
}
