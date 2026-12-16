const SUPABASE_URL = "https://sbaipjpucntrvwgedcwd.supabase.co";

const SUPABASE_KEY = "sb_publishable_YxsyfU_9CCYeKBrajIuT7Q_xlNKQreZ";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

console.log("VANTAGE DATABASE CLIENT INITIALIZED");

let currentPlayer = null;

async function initializePlayer() {

    try {

        const { data: sessionData, error: sessionError } =
            await supabaseClient.auth.getSession();

        if (sessionError) {
            throw sessionError;
        }

        let user = sessionData.session?.user;

        if (!user) {

            const { data, error } =
                await supabaseClient.auth.signInAnonymously();

            if (error) {
                throw error;
            }

            user = data.user;

        }

        currentPlayer = user.id;

        const playerName =
            "PLAYER_" + user.id.substring(0, 8).toUpperCase();

        const { error: playerError } =
            await supabaseClient
                .from("players")
                .upsert({
                    id: currentPlayer,
                    player_name: playerName,
                    last_seen: new Date().toISOString()
                });

        if (playerError) {
            throw playerError;
        }

        console.log("PLAYER AUTHENTICATED:", playerName);
        console.log("PLAYER ID:", currentPlayer);

    } catch (error) {

        console.error("VANTAGE DATABASE ERROR:", error);

    }

}

initializePlayer();

async function sendActivityLog(type, detail) {

    if (!currentPlayer) {
        return;
    }

    try {

        const { error } = await supabaseClient
            .from("activity_logs")
            .insert({
                player_id: currentPlayer,
                event_type: type,
                event_detail: detail
            });

        if (error) {
            throw error;
        }

        console.log("ONLINE LOG SAVED:", type);

    } catch (error) {

        console.error("ONLINE LOG ERROR:", error);

    }

}

initializePlayer();

async function sendActivityLog(type, detail) {

    if (!currentPlayer) {
        return;
    }

    try {

        const { error } = await supabaseClient
            .from("activity_logs")
            .insert({
                player_id: currentPlayer,
                event_type: type,
                event_detail: detail
            });

        if (error) {
            throw error;
        }

        console.log("ONLINE LOG SAVED:", type);

    } catch (error) {

        console.error("ONLINE LOG ERROR:", error);

    }

}