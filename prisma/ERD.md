```mermaid
erDiagram

        AuthAction {
            LOGIN LOGIN
LOGOUT LOGOUT
PASSWORD_RESET PASSWORD_RESET
        }
    


        Role {
            ADMIN ADMIN
MODERATOR MODERATOR
MEMBER MEMBER
        }
    


        messageRole {
            CHAIRMAN CHAIRMAN
ADVISOR ADVISOR
        }
    


        Status {
            ACTIVE ACTIVE
DEACTIVATED DEACTIVATED
CLOSED CLOSED
        }
    


        CommitteeType {
            EXECUTIVE EXECUTIVE
ELECTION ELECTION
        }
    


        EventType {
            WORKSHOP WORKSHOP
SEMINAR SEMINAR
CONFERENCE CONFERENCE
CONTEST CONTEST
ELECTION ELECTION
OTHER OTHER
        }
    


        EventStatus {
            DRAFT DRAFT
PUBLISHED PUBLISHED
        }
    


        SponsorTier {
            TITLE TITLE
PLATINUM PLATINUM
GOLD GOLD
SILVER SILVER
BRONZE BRONZE
PARTNER PARTNER
        }
    
  "users" {
    String userId "🗝️"
    String name 
    String email 
    String password 
    String image "❓"
    String signature "❓"
    Role role 
    Status status 
    String session "❓"
    String resetOtp "❓"
    DateTime resetOtpExpiresAt "❓"
    Int resetOtpAttempts 
    Int failedLoginAttempts 
    DateTime lockedUntil "❓"
    Boolean isPasswordChanged 
    DateTime createdAt 
    DateTime updatedAt 
    }
  

  "auth_logs" {
    String id "🗝️"
    AuthAction action 
    String ip "❓"
    String userAgent "❓"
    DateTime createdAt 
    }
  

  "OtpVerification" {
    String id "🗝️"
    String email 
    String otp 
    Int attempts 
    DateTime expiresAt 
    DateTime createdAt 
    }
  

  "refresh_tokens" {
    String id "🗝️"
    String tokenHash 
    String ip "❓"
    String userAgent "❓"
    DateTime expiresAt 
    DateTime createdAt 
    }
  

  "committees" {
    String committeeId "🗝️"
    CommitteeType type 
    Int year 
    Status status 
    DateTime createdAt 
    DateTime updatedAt 
    }
  

  "posts" {
    String postId "🗝️"
    String postTitle 
    Status status 
    DateTime createdAt 
    }
  

  "user_posts" {
    Status status 
    Int priority 
    DateTime updatedAt 
    DateTime createdAt 
    }
  

  "events" {
    String eventId "🗝️"
    String slug 
    EventType type 
    String cardBannerUrl "❓"
    String detailBannerUrl "❓"
    String title 
    DateTime startDate 
    DateTime endDate "❓"
    String vanue "❓"
    String shortDescription 
    String description 
    EventStatus status 
    DateTime createdAt 
    DateTime updatedAt 
    }
  

  "sponsors" {
    String sponsorId "🗝️"
    String name 
    String logoUrl "❓"
    String website "❓"
    DateTime createdAt 
    DateTime updatedAt 
    }
  

  "event_sponsors" {
    String id "🗝️"
    SponsorTier tier "❓"
    String contactPerson "❓"
    String email "❓"
    String phone "❓"
    Int displayOrder 
    Boolean isPublic 
    String comment "❓"
    DateTime createdAt 
    }
  

  "galleries" {
    String galleryId "🗝️"
    String imageUrl 
    String caption "❓"
    String location "❓"
    DateTime date "❓"
    Boolean isHero 
    Boolean isPublic 
    DateTime createdAt 
    DateTime updatedAt 
    }
  

  "messages" {
    String messageId "🗝️"
    messageRole role 
    String name 
    String designation 
    String photoUrl "❓"
    Int displayOrder 
    String message 
    DateTime createdAt 
    }
  

  "system_settings" {
    String id "🗝️"
    Boolean isMembershipOpen 
    DateTime updatedAt 
    }
  

  "categories" {
    String code "🗝️"
    String name 
    String shortName 
    DateTime createdAt 
    DateTime updatedAt 
    }
  

  "notices" {
    String noticeId "🗝️"
    String subject 
    String signatoryId 
    String noticeUrl "❓"
    Boolean isSignatoryApproved 
    Boolean isPublic 
    DateTime createdAt 
    DateTime updatedAt 
    }
  
    "users" |o--|| "Role" : "enum:role"
    "users" |o--|| "Status" : "enum:status"
    "auth_logs" |o--|| "AuthAction" : "enum:action"
    "auth_logs" }o--|| "users" : "user"
    "refresh_tokens" }o--|| "users" : "user"
    "committees" |o--|| "CommitteeType" : "enum:type"
    "committees" |o--|| "Status" : "enum:status"
    "posts" |o--|| "Status" : "enum:status"
    "posts" }o--|| "committees" : "committee"
    "user_posts" }o--|| "posts" : "post"
    "user_posts" }o--|| "users" : "user"
    "user_posts" }o--|| "committees" : "committee"
    "user_posts" |o--|| "Status" : "enum:status"
    "events" |o--|| "EventType" : "enum:type"
    "events" |o--|| "EventStatus" : "enum:status"
    "events" }o--|| "committees" : "committee"
    "event_sponsors" }o--|| "events" : "event"
    "event_sponsors" }o--|| "sponsors" : "sponsor"
    "event_sponsors" |o--|o "SponsorTier" : "enum:tier"
    "galleries" }o--|o "events" : "event"
    "messages" |o--|| "messageRole" : "enum:role"
    "notices" }o--|| "committees" : "committee"
    "notices" }o--|| "categories" : "sarok"
```
