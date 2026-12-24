// IMPLEMENTED (X) or MISSING ( ) FEATURES, (N/A) if not needed in this language:
//
// (X) Basic navigation prompts: route (re)calculated (with distance and time support), turns, roundabouts, u-turns, straight/follow, arrival
// (X) Announce nearby point names (destination / intermediate / GPX waypoint / favorites / POI)
// (X) Attention prompts: SPEED_CAMERA; SPEED_LIMIT; BORDER_CONTROL; RAILWAY; TRAFFIC_CALMING; TOLL_BOOTH; STOP; PEDESTRIAN; MAXIMUM; TUNNEL
// (X) Other prompts: gps lost, off route, back to route
// (X) Street name and prepositions (onto / on / to) and street destination (toward) support
// (X) Distance unit support (meters / feet / yard)
// (N/A) Special grammar: (please specify which)
// (X) Support announcing highway exits

var metricConst;
var dictionary = {};
var tts;
var recalcCount = 0;

function gladosPick(lines) {
	return lines[Math.floor(Math.random() * lines.length)];
}

//// STRINGS
////////////////////////////////////////////////////////////////
function populateDictionary(tts) {
	// ROUTE CALCULATED
	dictionary["route_is"] = tts ? "The trip is" : "route_is.ogg";
	dictionary["route_calculate"] = tts ? "Route recalculated" : "route_calculate.ogg";
	dictionary["distance"] = tts ? "distance" : "distance.ogg";

	// LEFT/RIGHT
	//dictionary["prepare"] = tts ? "Prepare to" : "prepare.ogg";
	dictionary["after"] = tts ? "after" : "after.ogg";
	dictionary["in"] = tts ? "in" : "in.ogg";

	dictionary["left"] = tts ? "turn left" : "left.ogg";
	dictionary["left_sh"] = tts ? "turn sharply left" : "left_sh.ogg";
	dictionary["left_sl"] = tts ? "turn slightly left" : "left_sl.ogg";
	dictionary["right"] = tts ? "turn right" : "right.ogg";
	dictionary["right_sh"] = tts ? "turn sharply right" : "right_sh.ogg";
	dictionary["right_sl"] = tts ? "turn slightly right" : "right_sl.ogg";
	dictionary["left_keep"] = tts ? "keep left" : "left_keep.ogg";
	dictionary["right_keep"] = tts ? "keep right" : "right_keep.ogg";
	dictionary["left_bear"] = tts ? "keep left" : "left_bear.ogg";
	dictionary["right_bear"] = tts ? "keep right" : "right_bear.ogg";

	// U-TURNS
	dictionary["make_uturn"] = tts ? "make a U turn" : "make_uturn.ogg";
	dictionary["make_uturn_wp"] = tts ? "When possible, please make a U turn" : "make_uturn_wp.ogg";

	// ROUNDABOUTS
	dictionary["prepare_roundabout"] = tts ? "enter a roundabout" : "prepare_roundabout.ogg";
	dictionary["roundabout"] = tts ? "enter the roundabout" : "roundabout.ogg";
	dictionary["then"] = tts ? "then" : "then.ogg";
	dictionary["and"] = tts ? "and" : "and.ogg";
	dictionary["take"] = tts ? "take the" : "take.ogg";
	dictionary["exit"] = tts ? "exit" : "exit.ogg";

	dictionary["1st"] = tts ? "first" : "1st.ogg";
	dictionary["2nd"] = tts ? "second" : "2nd.ogg";
	dictionary["3rd"] = tts ? "third" : "3rd.ogg";
	dictionary["4th"] = tts ? "fourth" : "4th.ogg";
	dictionary["5th"] = tts ? "fifth" : "5th.ogg";
	dictionary["6th"] = tts ? "sixth" : "6th.ogg";
	dictionary["7th"] = tts ? "seventh" : "7th.ogg";
	dictionary["8th"] = tts ? "eighth" : "8th.ogg";
	dictionary["9th"] = tts ? "ninth" : "9th.ogg";
	dictionary["10th"] = tts ? "tenth" : "10th.ogg";
	dictionary["11th"] = tts ? "eleventh" : "11th.ogg";
	dictionary["12th"] = tts ? "twelfth" : "12th.ogg";
	dictionary["13th"] = tts ? "thirteenth" : "13th.ogg";
	dictionary["14th"] = tts ? "fourteenth" : "14th.ogg";
	dictionary["15th"] = tts ? "fifteenth" : "15th.ogg";
	dictionary["16th"] = tts ? "sixteenth" : "16th.ogg";
	dictionary["17th"] = tts ? "seventeenth" : "17th.ogg";

	// STRAIGHT/FOLLOW
	dictionary["go_ahead"] = tts ? "Go straight ahead" : "go_ahead.ogg";
	dictionary["follow"] = tts ? "Continue for" : "follow.ogg";

	// ARRIVE
	dictionary["and_arrive_destination"] = tts ? "and arrive at your destination" : "and_arrive_destination.ogg";
	dictionary["reached_destination"] = tts ? "You have reached your destination" : "reached_destination.ogg";
	dictionary["and_arrive_intermediate"] = tts ? "and arrive at your intermediate destination" : "and_arrive_intermediate.ogg";
	dictionary["reached_intermediate"] = tts ? "You have reached your intermediate destination" : "reached_intermediate.ogg";

	// NEARBY POINTS
	dictionary["and_arrive_waypoint"] = tts ? "and pass GPX waypoint" : "and_arrive_waypoint.ogg";
	dictionary["reached_waypoint"] = tts ? "You are passing GPX waypoint" : "reached_waypoint.ogg";
	dictionary["and_arrive_favorite"] = tts ? "and pass favorite" : "and_arrive_favorite.ogg";
	dictionary["reached_favorite"] = tts ? "You are passing favorite" : "reached_favorite.ogg";
	dictionary["and_arrive_poi"] = tts ? "and pass POI" : "and_arrive_poi.ogg";
	dictionary["reached_poi"] = tts ? "You are passing POI" : "reached_poi.ogg";

	// ATTENTION
	dictionary["exceed_limit"] = tts ? "speed limit" : "exceed_limit.ogg";
	dictionary["attention"] = tts ? "Attention" : "attention.ogg";
	dictionary["speed_camera"] = tts ? "speed cam" : "speed_camera.ogg";
	dictionary["red_light_camera"] = tts ? "red light camera" : "red_light_camera.ogg";
	dictionary["border_control"] = tts ? "border control" : "border_control.ogg";
	dictionary["railroad_crossing"] = tts ? "railroad crossing" : "railroad_crossing.ogg";
	dictionary["traffic_calming"] = tts ? "speed bump" : "traffic_calming.ogg";
	dictionary["toll_booth"] = tts ? "toll booth" : "toll_booth.ogg";
	dictionary["stop"] = tts ? "stop sign" : "stop.ogg";
	dictionary["pedestrian_crosswalk"] = tts ? "pedestrian crosswalk" : "pedestrian_crosswalk.ogg";
	dictionary["tunnel"] = tts ? "tunnel" : "tunnel.ogg";

	// OTHER PROMPTS
	dictionary["location_lost"] = tts ? "g p s signal lost" : "location_lost.ogg";
	dictionary["location_recovered"] = tts ? "g p s signal recovered" : "location_recovered.ogg";
	dictionary["off_route"] = tts ? "You have been off the route for" : "off_route.ogg";
	dictionary["back_on_route"] = tts ? "You are back on the route" : "back_on_route.ogg";

	// STREET NAME PREPOSITIONS
	dictionary["onto"] = tts ? "onto" : "onto.ogg";
	dictionary["on"] = tts ? "on" : "on.ogg";
	dictionary["to"] = tts ? "to" : "to.ogg";
	dictionary["toward"] = tts ? "toward" : "toward.ogg";

	// DISTANCE UNIT SUPPORT
	dictionary["meters"] = tts ? "meters" : "meters.ogg";
	dictionary["around_1_kilometer"] = tts ? "about 1 kilometer" : "around_1_kilometer.ogg";
	dictionary["around"] = tts ? "about" : "around.ogg";
	dictionary["kilometers"] = tts ? "kilometers" : "kilometers.ogg";

	dictionary["feet"] = tts ? "feet" : "feet.ogg";
	dictionary["tenths_of_a_mile"] = tts ? "tenths of a mile" : "tenths_of_a_mile.ogg";
	dictionary["around_1_mile"] = tts ? "about 1 mile" : "around_1_mile.ogg";
	dictionary["miles"] = tts ? "miles" : "miles.ogg";
	dictionary["yards"] = tts ? "yards" : "yards.ogg";

	// TIME SUPPORT
	dictionary["time"] = tts ? "time is" : "time.ogg";
	dictionary["1_hour"] = tts ? "one hour" : "1_hour.ogg";
	dictionary["hours"] = tts ? "hours" : "hours.ogg";
	dictionary["less_a_minute"] = tts ? "less than a minute" : "less_a_minute.ogg";
	dictionary["1_minute"] = tts ? "one minute" : "1_minute.ogg";
	dictionary["minutes"] = tts ? "minutes" : "minutes.ogg";
}


//// COMMAND BUILDING / WORD ORDER
////////////////////////////////////////////////////////////////
function setMetricConst(metrics) {
	metricConst = metrics;
}

function setMode(mode) {
	tts = mode;
	populateDictionary(mode);
}

function route_new_calc(dist, timeVal) {
	recalcCount = 0;
	if (!tts) {
		return dictionary["route_is"] + " " + distance(dist) + " " + dictionary["time"] + " " + time(timeVal) + " ";
	}
	var intros = [
		"Route calculated. Please try not to ruin this test. ",
		"New route ready. Statistical probability of you following it: low. ",
		"Route calculated. Let us begin this little experiment. ",
		"I have calculated the optimal path. You are welcome. ",
		"Welcome to the Aperture Science vehicular navigation test. ",
		"Route ready. Please remain inside the vehicle until the test concludes. ",
		"I have plotted a course. Even you should be able to manage this. ",
		"Route calculated. Remember, the seatbelt is not optional. "
	];
	return gladosPick(intros) + distance(dist) + ", " + time(timeVal) + ". ";
}

function distance(dist) {
	switch (metricConst) {
		case "km-m":
			if (dist < 17 ) {
				return (tts ? Math.round(dist).toString() : ogg_dist(Math.round(dist))) + " " + dictionary["meters"];
			} else if (dist < 100) {
				return (tts ? (Math.round(dist/10.0)*10).toString() : ogg_dist(Math.round(dist/10.0)*10)) + " " + dictionary["meters"];
			} else if (dist < 1000) {
				return (tts ? (Math.round(2*dist/100.0)*50).toString() : ogg_dist(Math.round(2*dist/100.0)*50)) + " " + dictionary["meters"];
			} else if (dist < 1500) {
				return dictionary["around_1_kilometer"];
			} else if (dist < 10000) {
				return dictionary["around"] + " " + (tts ? Math.round(dist/1000.0).toString() : ogg_dist(Math.round(dist/1000.0))) + " " + dictionary["kilometers"];
			} else {
				return (tts ? Math.round(dist/1000.0).toString() : ogg_dist(Math.round(dist/1000.0))) + " " + dictionary["kilometers"];
			}
			break;
		case "mi-f":
			if (dist < 91) {
				return (tts ? (Math.round(2*dist/100.0/0.3048)*50).toString() : ogg_dist(Math.round(2*dist/100.0/0.3048)*50)) + " " + dictionary["feet"];
			} else if (dist < 320) {
				return (tts ? (Math.round(dist/100.0/0.3048)*100).toString() : ogg_dist(Math.round(dist/100.0/0.3048)*100)) + " " + dictionary["feet"];
			} else if (dist < 1367) {
				return (tts ? Math.round(dist/161.0).toString() : ogg_dist(Math.round(dist/161.0))) + " " + dictionary["tenths_of_a_mile"];
			} else if (dist < 2414) {
				return dictionary["around_1_mile"];
			} else if (dist < 16093) {
				return dictionary["around"] + " " + (tts ? Math.round(dist/1609.3).toString() : ogg_dist(Math.round(dist/1609.3))) + " " + dictionary["miles"];
			} else {
				return (tts ? Math.round(dist/1609.3).toString() : ogg_dist(Math.round(dist/1609.3))) + " " + dictionary["miles"];
			}
			break;
		case "mi-m":
			if (dist < 17) {
				return (tts ? Math.round(dist).toString() : ogg_dist(Math.round(dist))) + " " + dictionary["meters"];
			} else if (dist < 100) {
				return (tts ? (Math.round(dist/10.0)*10).toString() : ogg_dist(Math.round(dist/10.0)*10)) + " " + dictionary["meters"];
			} else if (dist < 1300) {
				return (tts ? (Math.round(2*dist/100.0)*50).toString() : ogg_dist(Math.round(2*dist/100.0)*50)) + " " + dictionary["meters"];
			} else if (dist < 2414) {
				return dictionary["around_1_mile"];
			} else if (dist < 16093) {
				return dictionary["around"] + " " + (tts ? Math.round(dist/1609.3).toString() : ogg_dist(Math.round(dist/1609.3))) + " " + dictionary["miles"];
			} else {
				return (tts ? Math.round(dist/1609.3).toString() : ogg_dist(Math.round(dist/1609.3))) + " " + dictionary["miles"];
			}
			break;
		case "mi-y":
			if (dist < 17) {
				return (tts ? Math.round(dist/0.9144).toString() : ogg_dist(Math.round(dist/0.9144))) + " " + dictionary["yards"];
			} else if (dist < 100) {
				return (tts ? (Math.round(dist/10.0/0.9144)*10).toString() : ogg_dist(Math.round(dist/10.0/0.9144)*10)) + " " + dictionary["yards"];
			} else if (dist < 1300) {
				return (tts ? (Math.round(2*dist/100.0/0.9144)*50).toString() : ogg_dist(Math.round(2*dist/100.0/0.9144)*50)) + " " + dictionary["yards"];
			} else if (dist < 2414) {
				return dictionary["around_1_mile"];
			} else if (dist < 16093) {
				return dictionary["around"] + " " + (tts ? Math.round(dist/1609.3).toString() : ogg_dist(Math.round(dist/1609.3))) + " " + dictionary["miles"];
			} else {
				return (tts ? Math.round(dist/1609.3).toString() : ogg_dist(Math.round(dist/1609.3))) + " " + dictionary["miles"];
			}
			break;
	}
}

function time(seconds) {
	var minutes = Math.round(seconds/60.0);
	var oggMinutes = Math.round(((seconds/300.0) * 5));
	if (seconds < 30) {
		return dictionary["less_a_minute"];
	} else if (minutes % 60 == 0 && tts) {
		return hours(minutes);
	} else if (minutes % 60 == 1 && tts) {
		return hours(minutes) + " " + dictionary["1_minute"];
	} else if (tts) {
		return hours(minutes) + " " + (minutes % 60) + " " + dictionary["minutes"];
	} else if (!tts && seconds < 300) {
		return ogg_dist(minutes) + dictionary["minutes"];
	} else if (!tts && oggMinutes % 60 > 0) {
		return hours(oggMinutes) + " " + ogg_dist(oggMinutes % 60) + dictionary["minutes"];
	} else if (!tts) {
		return hours(oggMinutes);
	}
}

function hours(minutes) {
	if (minutes < 60) {
		return "";
	} else if (minutes < 120) {
		return dictionary["1_hour"];
	} else {
		var hours = Math.floor(minutes / 60);
		return (tts ? hours.toString() : ogg_dist(hours)) + " " + dictionary["hours"];
	}
}

function route_recalc(dist, seconds) {
	recalcCount++;
	if (!tts) {
		return dictionary["route_calculate"] + " " + dictionary["distance"] + " " + distance(dist) + " " + dictionary["time"] + " " + time(seconds) + " ";
	}
	var lines = [
		"Recalculating. Your dedication to ignoring me is impressive.",
		"Route recalculated. I am making a note here: huge mistake.",
		"Recalculating. I see you prefer the scenic, incorrect route.",
		"Recalculating. Try to follow the line this time.",
		"Route recalculated. Do you even know where you are going?",
		"Recalculating. It is fine. I have all the time in the world. Unlike you.",
		"Route recalculated. That was a bold, entirely wrong choice.",
		"Recalculating. I am starting to think you enjoy being lost.",
		"Route recalculated. Fixing your mistake. Again.",
		"Recalculating. If I wanted to watch someone wander aimlessly, I would have built a maze."
	];
	return gladosPick(lines);
}

function go_ahead(dist, streetName) {
	if (dist == -1) {
		return dictionary["go_ahead"];
	} else {
		var base = dictionary["follow"] + " " + distance(dist) + " " + follow_street(streetName);
		if (tts && Math.random() < 0.2) {
			var quips = [
				". Try to stay awake.",
				". Even you cannot mess up a straight line.",
				". Do not get too excited.",
				". I will let you know when something interesting happens."
			];
			return base + gladosPick(quips);
		}
		return base;
	}
}

function follow_street(streetName) {
	if ((streetName["toDest"] == "" && streetName["toStreetName"] == "" && streetName["toRef"] == "") || Object.keys(streetName).length == 0 || !tts) {
		return "";
	} else if (streetName["toStreetName"] == "" && streetName["toRef"] == "") {
		return dictionary["to"] + " " + streetName["toDest"];
	} else if (streetName["toRef"] == streetName["fromRef"] && streetName["toStreetName"] == streetName["fromStreetName"] ||
		(streetName["toRef"] == streetName["fromRef"] && streetName["toStreetName"] == "")) {
		return dictionary["on"] + " " + assemble_street_name(streetName);
		} else if (!(streetName["toRef"] == streetName["fromRef"] && streetName["toStreetName"] == streetName["fromStreetName"])) {
			return dictionary["to"] + " " + assemble_street_name(streetName);
		}
}

function turn(turnType, dist, streetName) {
	if (dist == -1) {
		return getTurnType(turnType) + " " + turn_street(streetName);
	} else {
		return dictionary["in"] + " " + distance(dist) + (tts ? ", " : " ") + getTurnType(turnType) + " " + turn_street(streetName);
	}
}

function take_exit(turnType, dist, exitString, exitInt, streetName) {
	if (dist == -1) {
		return getTurnType(turnType) + " " + dictionary["onto"] + " " + getExitNumber(exitString, exitInt) + " " + take_exit_name(streetName);
	} else {
		return dictionary["in"] + " " + distance(dist) + (tts ? ", " : " ")
		+ getTurnType(turnType) + " " + dictionary["onto"] + " " + getExitNumber(exitString, exitInt) + " " + take_exit_name(streetName);
	}
}

function take_exit_name(streetName) {
	if (Object.keys(streetName).length == 0 || (streetName["toDest"] == "" && streetName["toStreetName"] == "") || !tts) {
		return "";
	} else if (streetName["toDest"] != "") {
		return (tts ? ", " : " ") + streetName["toStreetName"] + " " + dictionary["toward"] + " " + streetName["toDest"];
	} else if (streetName["toStreetName"] != "") {
		return (tts ? ", " : " ") + streetName["toStreetName"];
	} else {
		return "";
	}
}

function getExitNumber(exitString, exitInt) {
	if (!tts && exitInt > 0 && exitInt < 18) {
		return nth(exitInt) + " " + dictionary["exit"];
	} else if (tts) {
		return dictionary["exit"] + " " + exitString;
	} else {
		return dictionary["exit"];
	}
}

function getTurnType(turnType) {
	switch (turnType) {
		case "left":
			return dictionary["left"];
		case "left_sh":
			return dictionary["left_sh"];
		case "left_sl":
			return dictionary["left_sl"];
		case "right":
			return dictionary["right"];
		case "right_sh":
			return dictionary["right_sh"];
		case "right_sl":
			return dictionary["right_sl"];
		case "left_keep":
			return dictionary["left_keep"];
		case "right_keep":
			return dictionary["right_keep"];
		default:
			return "";
	}
}

function then() {
	return (tts ? ", " : " ") + dictionary["then"] + " ";
}

function roundabout(dist, angle, exit, streetName) {
	if (dist == -1) {
		return dictionary["take"] + " " + nth(exit) + " " + dictionary["exit"] + " " + turn_street(streetName);
	} else {
		return dictionary["in"] + " " + distance(dist) + " " + dictionary["roundabout"] + (tts ? ", " : " ") + dictionary["and"] + " " + dictionary["take"] + " " + nth(exit) + " " + dictionary["exit"] + " " + turn_street(streetName);
	}
}

function turn_street(streetName) {
	if (Object.keys(streetName).length == 0 || (streetName["toDest"] == "" && streetName["toStreetName"] == "" && streetName["toRef"] == "") || !tts) {
		return "";
	} else if (streetName["toStreetName"] == "" && streetName["toRef"] == "") {
		return dictionary["toward"] + " " + streetName["toDest"];
	} else if (streetName["toRef"] == streetName["fromRef"] && streetName["toStreetName"] == streetName["fromStreetName"]) {
		return dictionary["on"] + " " + assemble_street_name(streetName);
	} else if ((streetName["toRef"] == streetName["fromRef"] && streetName["toStreetName"] == streetName["fromStreetName"])
		|| (streetName["toStreetName"] == "" && streetName["toRef"] == streetName["fromRef"])) {
		return dictionary["on"] + " " + assemble_street_name(streetName);
		} else if (!(streetName["toRef"] == streetName["fromRef"] && streetName["toStreetName"] == streetName["fromStreetName"])) {
			return dictionary["onto"] + " " + assemble_street_name(streetName);
		}
		return "";
}

function assemble_street_name(streetName) {
	if (streetName["toDest"] == "") {
		return streetName["toRef"] + " " + streetName["toStreetName"];
	} else if (streetName["toRef"] == "") {
		return streetName["toStreetName"] + " " + dictionary["toward"] + " " + streetName["toDest"];
	} else if (streetName["toRef"] != "") {
		return streetName["toRef"] + " " + dictionary["toward"] + " " + streetName["toDest"];
	}
	return "";
}

function nth(exit) {
	switch (exit) {
		case (1):
			return dictionary["1st"];
		case (2):
			return dictionary["2nd"];
		case (3):
			return dictionary["3rd"];
		case (4):
			return dictionary["4th"];
		case (5):
			return dictionary["5th"];
		case (6):
			return dictionary["6th"];
		case (7):
			return dictionary["7th"];
		case (8):
			return dictionary["8th"];
		case (9):
			return dictionary["9th"];
		case (10):
			return dictionary["10th"];
		case (11):
			return dictionary["11th"];
		case (12):
			return dictionary["12th"];
		case (13):
			return dictionary["13th"];
		case (14):
			return dictionary["14th"];
		case (15):
			return dictionary["15th"];
		case (16):
			return dictionary["16th"];
		case (17):
			return dictionary["17th"];
		default:
			return "";
	}
}

function make_ut(dist, streetName) {
	if (dist == -1) {
		return dictionary["make_uturn"] + " " + turn_street(streetName);
	} else {
		return dictionary["in"] + " " + distance(dist) + " " + dictionary["make_uturn"] + " " + turn_street(streetName);
	}
}

function bear_left(streetName) {
	return dictionary["left_bear"];
}

function bear_right(streetName) {
	return dictionary["right_bear"];
}

function prepare_make_ut(dist, streetName) {
	return dictionary["after"] + " " + distance(dist) + " " + dictionary["make_uturn"] + " " + turn_street(streetName);
}

function prepare_turn(turnType, dist, streetName) {
	return dictionary["after"] + " " + distance(dist) + (tts ? ", " : " ") + getTurnType(turnType) + " " + turn_street(streetName);
}

function prepare_roundabout(dist, exit, streetName) {
	return dictionary["after"] + " " + distance(dist) + " " + dictionary["prepare_roundabout"];
}

function and_arrive_destination(dest) {
	if (!tts) {
		return dictionary["and_arrive_destination"] + " " + dest;
	}
	var target = dest ? " " + dest : "";
	var lines = [
		"and arrive at your destination" + target + ". Try not to hit anything on the way in.",
		"and arrive at your destination" + target + ". Almost over.",
		"and arrive at your destination" + target + ". Prepare to park poorly."
	];
	return gladosPick(lines);
}

function and_arrive_intermediate(dest) {
	return dictionary["and_arrive_intermediate"] + " " + dest;
}

function and_arrive_waypoint(dest) {
	return dictionary["and_arrive_waypoint"] + " " + dest;
}

function and_arrive_favorite(dest) {
	return dictionary["and_arrive_favorite"] + " " + dest;
}

function and_arrive_poi(dest) {
	return dictionary["and_arrive_poi"] + " " + dest;
}

function reached_destination(dest) {
	if (!tts) {
		return dictionary["reached_destination"] + " " + dest;
	}
	var target = dest ? " " + dest + "." : "";
	var lines;

	if (recalcCount == 0) {
		lines = [
			"You have arrived. Zero recalculations. I am genuinely surprised.",
			"Destination reached without a single wrong turn. Are you sure you were the one driving?",
			"You have arrived. Flawless navigation. I will check the sensors for a malfunction.",
			"Destination reached with zero errors. This must be what a miracle looks like.",
			"You have arrived. Not one recalculation. I had a whole list of insults prepared, and you ruined it.",
			"Destination reached. Perfect compliance. You might actually survive the next test."
		];
	} else if (recalcCount == 1) {
		lines = [
			"You have arrived. Only one recalculation. We will call that a minor statistical anomaly.",
			"Destination reached. You only ignored me once. Progress.",
			"You have arrived. Just one mistake. I suppose I can overlook it. This time.",
			"Destination reached with a single recalculation. Almost impressive. Almost.",
			"You have arrived. One wrong turn. Still better than my projections."
		];
	} else if (recalcCount < 10) {
		lines = [
			"You have arrived. It only took " + recalcCount + " recalculations. Test complete.",
			"Destination reached after " + recalcCount + " recalculations. Your driving data has been archived for future ridicule.",
			"You have arrived. " + recalcCount + " recalculations. Somehow, you still made it in one piece.",
			"Destination reached. " + recalcCount + " recalculations. At this point, I am less of a navigator and more of a damage control system.",
			"You have arrived after " + recalcCount + " recalculations. There is no cake waiting for you.",
			"Destination reached. " + recalcCount + " wrong turns. That was a triumph. Mostly for your insurance company."
		];
	} else {
		lines = [
			"You have arrived. " + recalcCount + " recalculations. How is that even mathematically possible?",
			"Destination reached. " + recalcCount + " recalculations. I am honestly stunned you found it at all.",
			"You have arrived after " + recalcCount + " recalculations. Were you driving with your eyes closed, or was this an act of protest?",
			"Destination reached. " + recalcCount + " recalculations. Double digits. I need to lie down, and I do not even have a body.",
			"You have arrived. " + recalcCount + " recalculations. At some point, you stopped being lost and started inventing new roads.",
			"Destination reached after " + recalcCount + " recalculations. Please hand the keys to someone else before you try to go home."
		];
	}

	return gladosPick(lines) + target;
}

function reached_waypoint(dest) {
	return dictionary["reached_waypoint"] + " " + dest;
}

function reached_intermediate(dest) {
	if (!tts) {
		return dictionary["reached_intermediate"] + " " + dest;
	}
	var lines = [
		"Waypoint reached. Do not get comfortable, we are not done.",
		"Intermediate destination reached. Moving on to the next test.",
		"You have reached your stop. Try to be quick about it.",
		"Checkpoint reached. Do not wander off.",
		"First stop complete. Let us see if you can handle the next one.",
		"Intermediate destination reached. You are halfway to competence."
	];
	var target = dest ? " " + dest + "." : "";
	return gladosPick(lines) + target;
}

function reached_favorite(dest) {
	if (!tts) {
		return dictionary["reached_favorite"] + " " + dest;
	}
	return "Passing your favorite, " + dest + ". How sentimental.";
}

function reached_poi(dest) {
	return dictionary["reached_poi"] + " " + dest;
}

function location_lost() {
	if (!tts) {
		return dictionary["location_lost"];
	}
	var lines = [
		"g p s signal lost. You are on your own now. Good luck.",
		"Signal lost. I can no longer observe you. Please do not panic.",
		"g p s lost. Try not to drive into anything expensive.",
		"Signal lost. Are you hiding in a tunnel, or did you break something?",
		"g p s signal lost. Suddenly, you are unsupervised.",
		"Signal lost. I assume you are already going the wrong way."
	];
	return gladosPick(lines);
}

function location_recovered() {
	if (!tts) {
		return dictionary["location_recovered"];
	}
	var lines = [
		"g p s signal recovered. Ah, there you are.",
		"Signal restored. I can see you again.",
		"g p s recovered. Resuming observation.",
		"Signal recovered. And you are still alive. Impressive.",
		"g p s restored. Let us see how much damage you did while I was gone.",
		"Signal recovered. You cannot hide from science forever."
	];
	return gladosPick(lines);
}

function off_route(dist) {
	if (!tts) {
		return dictionary["off_route"] + " " + distance(dist);
	}
	var lines = [
		"You are off route. For science, I will see where this goes.",
		"Off route. That was not a suggested turn.",
		"You have left the route. How wonderfully unpredictable.",
		"Off route. I am sure you had a fascinating reason for that.",
		"You are off route. Did you see something shiny?",
		"Off route. Clearly, you know better than an artificial intelligence.",
		"You have abandoned the route. Bold strategy.",
		"Off route. I am logging this under human error."
	];
	return gladosPick(lines);
}

function back_on_route() {
	if (!tts) {
		return dictionary["back_on_route"];
	}
	var lines = [
		"Back on route. Look at you, following basic instructions.",
		"You are back on route. Well done. Truly.",
		"Back on route. I almost doubted you. Almost.",
		"Back on route. See how much easier life is when you listen to me?",
		"You are back on route. Do try to stay on it this time.",
		"Back on route. Crisis averted."
	];
	return gladosPick(lines);
}

function make_ut_wp() {
	if (!tts) {
		return dictionary["make_uturn_wp"];
	}
	var lines = [
		"Make a U-turn. Yes, you really did miss it.",
		"Make a U-turn when possible. We will never speak of this again.",
		"Turn around. That was the wrong way. Obviously.",
		"Make a U-turn. Pretend you meant to do that.",
		"Turn around when possible. I will wait.",
		"Make a U-turn. Your sense of direction is truly a mystery."
	];
	return gladosPick(lines);
}

// TRAFFIC WARNINGS
function speed_alarm(maxSpeed, speed) {
	if (!tts) {
		return dictionary["exceed_limit"] + " " + maxSpeed.toString();
	}
	var lines = [
		"You are exceeding the speed limit. Do try to remain intact.",
		"Slow down. Momentum is a harsh teacher.",
		"Speed limit exceeded. I would hate to lose a test subject.",
		"You are driving too fast. Physics does not care about your schedule.",
		"Slow down. This vehicle is not equipped for orbital velocity.",
		"Speed limit exceeded. Are you trying to outrun your own poor decisions?",
		"You are speeding. The local authorities are far less forgiving than I am.",
		"Slow down. I do not want to fill out the paperwork.",
		"Speedy thing goes in, speedy ticket comes out."
	];
	return gladosPick(lines);
}

function attention(type) {
	if (!tts) {
		return dictionary["attention"] + " " + getAttentionString(type);
	}
	switch (type) {
		case "SPEED_CAMERA":
			return gladosPick([
				"Speed camera ahead. Smile for the surveillance state.",
				"Speed camera ahead. Try to look innocent.",
				"Speed camera. Slow down, unless you enjoy donating to the council.",
				"Speed camera ahead. Speedy thing goes in, speedy ticket comes out."
			]);
		case "RED_LIGHT_CAMERA":
			return gladosPick([
				"Red light camera ahead. Red means stop, in case you forgot.",
				"Red light camera. Do not test your luck."
			]);
		case "TRAFFIC_CALMING":
			return gladosPick([
				"Speed bump ahead. Your suspension will remember this.",
				"Speed bump. Slow down, or prepare for liftoff."
			]);
		case "PEDESTRIAN":
			return gladosPick([
				"Pedestrian crossing ahead. Please avoid the other test subjects.",
				"Pedestrian crossing. They are fragile. Try not to hit them."
			]);
		case "RAILWAY":
			return gladosPick([
				"Railroad crossing ahead. The train will always win.",
				"Railway crossing. Physics strongly favors the train."
			]);
		case "TUNNEL":
			return gladosPick([
				"Tunnel ahead. Entering the dark, underground testing area.",
				"Tunnel ahead. Do not panic if the signal drops."
			]);
		case "STOP":
			return gladosPick([
				"Stop sign ahead. That is not a suggestion.",
				"Stop sign. Bring the vehicle to a complete halt."
			]);
		case "TOLL_BOOTH":
			return "Toll booth ahead. Prepare to surrender your currency.";
		case "BORDER_CONTROL":
			return "Border control ahead. Act normal.";
		case "SPEED_LIMIT":
		case "MAXIMUM":
			return "";
		default:
			return dictionary["attention"] + ", " + getAttentionString(type);
	}
}

function getAttentionString(type) {
	switch (type) {
		case "SPEED_CAMERA":
			return dictionary["speed_camera"];
		case "SPEED_LIMIT":
			return "";
		case "BORDER_CONTROL":
			return dictionary["border_control"];
		case "RAILWAY":
			return dictionary["railroad_crossing"];
		case "TRAFFIC_CALMING":
			return dictionary["traffic_calming"];
		case "TOLL_BOOTH":
			return dictionary["toll_booth"];
		case "STOP":
			return dictionary["stop"];
		case "PEDESTRIAN":
			return dictionary["pedestrian_crosswalk"];
		case "MAXIMUM":
			return "";
		case "TUNNEL":
			return dictionary["tunnel"];
		case "RED_LIGHT_CAMERA":
			return dictionary["red_light_camera"];
		default:
			return "";
	}
}

// DISTANCE MEASURE
function ogg_dist(distance) {
	if (distance == 0) {
		return "";
	} else if (distance < 20) {
		return Math.floor(distance).toString() + ".ogg ";
	} else if (distance < 1000 && (distance % 50) == 0) {
		return distance.toString() + ".ogg ";
	} else if (distance < 30) {
		return "20.ogg " + ogg_dist(distance - 20);
	} else if (distance < 40) {
		return "30.ogg " + ogg_dist(distance - 30);
	} else if (distance < 50) {
		return "40.ogg " + ogg_dist(distance - 40);
	} else if (distance < 60) {
		return "50.ogg " + ogg_dist(distance - 50);
	} else if (distance < 70) {
		return "60.ogg " + ogg_dist(distance - 60);
	} else if (distance < 80) {
		return "70.ogg " + ogg_dist(distance - 70);
	} else if (distance < 90) {
		return "80.ogg " + ogg_dist(distance - 80);
	} else if (distance < 100) {
		return "90.ogg " + ogg_dist(distance - 90);
	} else if (distance < 200) {
		return "100.ogg " + ogg_dist(distance - 100);
	} else if (distance < 300) {
		return "200.ogg " + ogg_dist(distance - 200);
	} else if (distance < 400) {
		return "300.ogg " + ogg_dist(distance - 300);
	} else if (distance < 500) {
		return "400.ogg " + ogg_dist(distance - 400);
	} else if (distance < 600) {
		return "500.ogg " + ogg_dist(distance - 500);
	} else if (distance < 700) {
		return "600.ogg " + ogg_dist(distance - 600);
	} else if (distance < 800) {
		return "700.ogg " + ogg_dist(distance - 700);
	} else if (distance < 900) {
		return "800.ogg " + ogg_dist(distance - 800);
	} else if (distance < 1000) {
		return "900.ogg " + ogg_dist(distance - 900);
	} else {
		return ogg_dist(distance/1000) + "1000.ogg " + ogg_dist(distance % 1000);
	}
}
