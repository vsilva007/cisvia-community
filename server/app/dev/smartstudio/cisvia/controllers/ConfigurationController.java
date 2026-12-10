package dev.smartstudio.cisvia.controllers;

import com.typesafe.config.Config;
import play.libs.Json;
import play.mvc.Controller;
import play.mvc.Result;
import javax.inject.Inject;

public class ConfigurationController extends Controller {
    private final Config config;

    @Inject
    public ConfigurationController(Config config) { this.config = config; }

    public Result maps() {
        return ok(Json.newObject()
            .put("google", !config.getString("maps.googleBrowserKey").trim().isEmpty())
            .put("bing", config.getString("maps.bingKey")));
    }
}
