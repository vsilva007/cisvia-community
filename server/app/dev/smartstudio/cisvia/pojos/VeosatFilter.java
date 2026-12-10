package dev.smartstudio.cisvia.pojos;

import com.fasterxml.jackson.databind.node.ObjectNode;
import lombok.Getter;
import lombok.Setter;
import dev.smartstudio.cisvia.services.helpers.JsonHelper;

import java.io.IOException;
import java.util.Arrays;

@Getter
@Setter
public class VeosatFilter {
	private String[] vehicle;
	private String[] data;

	public VeosatFilter(String[] vehicle, String[] data) {
		this.vehicle = vehicle;
		this.data = data;
	}

	public VeosatFilter(ObjectNode json) throws IOException {
		JsonHelper.getMapper().readerForUpdating(this).readValue(json);
	}

	@Override
	public String toString() {
		return "VeosatFilter{" + "vehicle=" + Arrays.toString(vehicle) + ", data=" + Arrays.toString(data) + '}';
	}
}
