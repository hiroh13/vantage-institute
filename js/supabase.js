/* =========================================
   VANTAGE INSTITUTE
   DATABASE CONNECTION
   ========================================= */

const SUPABASE_URL = "https://sbaipjpucntrvwgedcwd.supabase.co";

const SUPABASE_KEY = "sb_publishable_YxsyfU_9CCYeKBrajIuT7Q_xlNKQreZ";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

console.log("VANTAGE DATABASE CLIENT INITIALIZED");


/* =========================================
   PLAYER SESSION
   ========================================= */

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

        if (!user) {
            throw new Error("PLAYER SESSION NOT AVAILABLE");
        }

        const playerName =
            "PLAYER_" + user.id.substring(0, 8).toUpperCase();

        const { error: playerError } =
            await supabaseClient
                .from("players")
                .upsert({
                    id: user.id,
                    player_name: playerName,
                    last_seen: new Date().toISOString()
                });

        if (playerError) {
            throw playerError;
        }

        currentPlayer = user.id;

        console.log("PLAYER AUTHENTICATED:", playerName);
        console.log("PLAYER ID:", currentPlayer);

        return currentPlayer;

    } catch (error) {

        console.error("VANTAGE DATABASE ERROR:", error);

        return null;

    }

}


/* =========================================
   INITIALIZATION
   ========================================= */

const playerReady = initializePlayer();


/* =========================================
   ACTIVITY TRACKING
   ========================================= */

async function sendActivityLog(type, detail) {

    const playerId = await playerReady;

    if (!playerId) {

        console.warn("ACTIVITY LOG SKIPPED: NO PLAYER SESSION");

        return;

    }

    try {

        const { error } = await supabaseClient
            .from("activity_logs")
            .insert({
                player_id: playerId,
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