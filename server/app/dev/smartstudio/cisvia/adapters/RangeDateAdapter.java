package dev.smartstudio.cisvia.adapters;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonRootName;
import com.fasterxml.jackson.databind.node.ObjectNode;
import dev.smartstudio.cisvia.exceptions.BadRequestException;
import lombok.Getter;
import lombok.Setter;
import play.Logger;
import dev.smartstudio.cisvia.services.helpers.JsonHelper;

import java.io.IOException;
import java.util.Date;
import java.util.UUID;

@Getter
@Setter
@JsonIgnoreProperties(ignoreUnknown = true)
@JsonRootName("")
public class RangeDateAdapter {
	private UUID userId;
	private Date start;
	private Date end;

	public RangeDateAdapter(ObjectNode json) throws BadRequestException {
		this.createFromJson(json);
	}

	public RangeDateAdapter(UUID userId, Date start, Date end) {
		this.userId = userId;
		this.start = start;
		this.end = end;
	}

	@Override
	public String toString() {
		return "RangeDateAdapter{" +
 				"user=" + userId +
 				", start=" + start +
 				", end=" + end + '}';
	}

	public void createFromJson(ObjectNode json) throws BadRequestException {
		try {
			JsonHelper.getMapper().readerForUpdating(this).readValue(json);
		} catch (IOException e) {
			Logger.debug(e.getMessage(), e);
			throw new BadRequestException(e.getMessage());
		}
	}
}
