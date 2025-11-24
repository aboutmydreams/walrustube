module waltube::video {
    use std::string::{String};
    use sui::event;
    use sui::coin::{Self, Coin};
    use sui::sui::SUI;
    use sui::transfer;
    use sui::tx_context::{Self, TxContext};
    use sui::object::{Self, UID};

    /// Struct representing a Video on Waltube
    public struct Video has key, store {
        id: UID,
        blob_id: String,
        title: String,
        description: String,
        creator: address,
    }

    /// Event emitted when a new video is created
    public struct VideoCreated has copy, drop {
        video_id: ID,
        creator: address,
        blob_id: String,
    }

    /// Event emitted when a video is tipped
    public struct VideoTipped has copy, drop {
        video_id: ID,
        from: address,
        amount: u64,
    }

    /// Create a new video
    public entry fun create_video(
        blob_id: String,
        title: String,
        description: String,
        ctx: &mut TxContext
    ) {
        let sender = tx_context::sender(ctx);
        let video = Video {
            id: object::new(ctx),
            blob_id,
            title,
            description,
            creator: sender,
        };

        event::emit(VideoCreated {
            video_id: object::id(&video),
            creator: sender,
            blob_id: video.blob_id,
        });

        transfer::public_transfer(video, sender);
    }

    /// Tip a video creator
    public entry fun tip_video(
        video: &Video,
        payment: Coin<SUI>,
        ctx: &mut TxContext
    ) {
        let amount = coin::value(&payment);
        let sender = tx_context::sender(ctx);
        
        // Transfer the payment to the video creator
        transfer::public_transfer(payment, video.creator);

        event::emit(VideoTipped {
            video_id: object::id(video),
            from: sender,
            amount,
        });
    }

    /// Burn a video (delete it)
    public entry fun burn_video(video: Video) {
        let Video { id, blob_id: _, title: _, description: _, creator: _ } = video;
        object::delete(id);
    }
}
