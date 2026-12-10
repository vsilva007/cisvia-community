package dev.smartstudio.cisvia.adapters;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonRootName;
import lombok.Getter;
import lombok.Setter;
import dev.smartstudio.cisvia.models.Role;
import dev.smartstudio.cisvia.models.User;

import java.util.UUID;

@Getter
@Setter
@JsonIgnoreProperties(ignoreUnknown = true)
@JsonRootName("User")
public class UserAdapter {
	private UUID id;
	private String fid;
	private String name;
	private String surname;
	private String login;
	private String photo;
	private Role role;
	private int planningsToApprove;
	private int planningsToExecute;

	public UserAdapter(User user, int planningsToApprove, int planningsToExecute) {
		this.id = user.getId();
		this.fid = user.getFid();
		this.name = user.getName();
		this.surname = user.getSurname();
		this.login = user.getLogin();
		this.photo = user.getPhoto();
		this.role = user.getRole();
		this.planningsToApprove = planningsToApprove;
		this.planningsToExecute = planningsToExecute;
	}

	@Override
	public String toString() {
		return "UserAdapter{" + "id=" + id + ", fid='" + fid + '\'' + ", name='" + name + '\'' + ", surname='" + surname + '\'' + ", login='" + login + '\'' + ", role=" + role + ", planningsToApprove=" + planningsToApprove + ", planningsToExecute="
				+ planningsToExecute + '}';
	}
}
