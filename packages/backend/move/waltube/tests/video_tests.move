#[test_only]
module waltube::video_tests {
    use waltube::video::{Self, Video};
    use sui::test_scenario as ts;
    use std::string::{utf8};
    use sui::coin::{mint_for_testing};
    use sui::sui::SUI;

    #[test]
    fun test_create_and_tip_video() {
        let user1 = @0xA;
        let user2 = @0xB;
        
        let mut scenario = ts::begin(user1);

        // 1. Create Video
        {
            let ctx = ts::ctx(&mut scenario);
            video::create_video(
                utf8(b"blob_id_123"),
                utf8(b"My First Video"),
                utf8(b"This is a test video"),
                ctx
            );
        };

        // 2. Verify Video creation
        ts::next_tx(&mut scenario, user1);
        {
            let video = ts::take_from_sender<Video>(&scenario);
            ts::return_to_sender(&scenario, video);
        };

        // 3. Tip Video
        ts::next_tx(&mut scenario, user2);
        {
            let mut video = ts::take_from_address<Video>(&scenario, user1);
            let ctx = ts::ctx(&mut scenario);
            let payment = mint_for_testing<SUI>(100, ctx);
            
            video::tip_video(&video, payment, ctx);
            
            ts::return_to_address(user1, video);
        };

        ts::end(scenario);
    }
}
