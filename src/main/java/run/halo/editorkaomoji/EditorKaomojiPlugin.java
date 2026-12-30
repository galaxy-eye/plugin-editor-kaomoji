package run.halo.editorkaomoji;

import org.springframework.stereotype.Component;
import run.halo.app.plugin.BasePlugin;
import run.halo.app.plugin.PluginContext;

/**
 * Kaomoji (颜文字) emoji picker plugin for Halo's default rich-text editor.
 *
 * @author ulala
 * @since 1.0.0
 */
@Component
public class EditorKaomojiPlugin extends BasePlugin {

    public EditorKaomojiPlugin(PluginContext pluginContext) {
        super(pluginContext);
    }

    @Override
    public void start() {
    }

    @Override
    public void stop() {
    }
}
