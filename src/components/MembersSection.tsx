import React, { useState } from 'react';
import { Award, Globe, Mail, Share2 } from 'lucide-react';
import member1 from '../assets/members/member-1.jpg';
import member2 from '../assets/members/member-2.jpg';
import member3 from '../assets/members/member-3.jpg';
import member4 from '../assets/members/member-4.jpg';
import member5 from '../assets/members/member-5.jpg';

interface ClubMember {
  id: string;
  name: string;
  role: string;
  badge: string;
  image: string;
  bio: string;
  focus: string[];
}

const CLUB_MEMBERS: ClubMember[] = [
  {
    id: 'member-1',
    name: 'Aarav Verma',
    role: 'Basketball Operations & Captain',
    badge: 'Member',
    image: member1,
    bio: 'Leads 5v5 varsity squad training, inter-collegiate scrimmages, and hardwood tournament officiating standards.',
    focus: ['5v5 Basketball', 'Squad Ops', 'Officiating'],
  },
  {
    id: 'member-2',
    name: 'Ayush Dungarwal',
    role: 'Club Lead & Tech Strategy',
    badge: 'Member',
    image: member2,
    bio: 'Driving Ignite Sports Club’s digital arena, tournament registration systems, and multi-sport event operations.',
    focus: ['Leadership', 'Event Tech', 'Strategy'],
  },
  {
    id: 'member-3',
    name: 'Ananya Sharma',
    role: 'Badminton Coordinator',
    badge: 'Member',
    image: member3,
    bio: 'Oversees singles and doubles ladder brackets, court scheduling, and BWF-standard match execution.',
    focus: ['Badminton', 'Brackets', 'Match Ops'],
  },
  {
    id: 'member-4',
    name: 'Rohan Kulkarni',
    role: 'Chess & Tactical Lead',
    badge: 'Member',
    image: member4,
    bio: 'Organizes Swiss-system rapid and blitz tournaments, DGT clock calibration, and fair-play arbitration.',
    focus: ['Swiss Chess', 'Arbitration', 'Tactics'],
  },
  {
    id: 'member-5',
    name: 'Vinay Nair',
    role: 'Logistics & Venue Manager',
    badge: 'Member',
    image: member5,
    bio: 'Manages arena equipment, player check-in desks, and on-ground tournament scheduling across all venues.',
    focus: ['Venues', 'Equipment', 'Scheduling'],
  },
];

export const MembersSection: React.FC = () => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <section id="members" className="ig-section ig-members">
      <div className="ig-container">
        <div className="ig-section__header">
          <div>
            <span className="ig-eyebrow">06 / CLUB LEADERSHIP &amp; SQUAD</span>
            <h2 className="ig-section__title">MEET THE MEMBERS</h2>
          </div>
          <p className="ig-section__note">
            The athletes and organizers powering Ignite Sports Club. Click any profile to
            view their role.
          </p>
        </div>

        <div className="ig-members-grid">
          {CLUB_MEMBERS.map((member) => {
            const isExpanded = expandedId === member.id;
            return (
              <article
                key={member.id}
                className={`ig-member-card ${isExpanded ? 'is-expanded' : ''}`}
                onMouseEnter={() => setExpandedId(member.id)}
                onMouseLeave={() => setExpandedId(null)}
                onFocus={() => setExpandedId(member.id)}
                onBlur={() => setExpandedId(null)}
                tabIndex={0}
                aria-expanded={isExpanded}
              >
                <div className="ig-member-card__media">
                  <img src={member.image} alt={member.name} loading="lazy" />
                  <span className="ig-member-badge">
                    <Award size={12} /> {member.badge}
                  </span>
                </div>

                <div className="ig-member-card__body">
                  <div className="ig-member-card__head">
                    <div>
                      <h3>{member.name}</h3>
                      <p className="ig-member-card__role">{member.role}</p>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="ig-member-card__expanded">
                      <p className="ig-member-card__bio">{member.bio}</p>
                      <span className="ig-member-focus-label">CORE FOCUS</span>
                      <div className="ig-member-focus-tags">
                        {member.focus.map((tag) => (
                          <span key={tag}>{tag}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div
                    className="ig-member-card__socials"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <a href="#contact" aria-label={`${member.name} Profile`}>
                      <Globe size={15} />
                    </a>
                    <a href="#contact" aria-label={`Share ${member.name}`}>
                      <Share2 size={15} />
                    </a>
                    <a href="mailto:hello@igniteclub.org" aria-label={`Email ${member.name}`}>
                      <Mail size={15} />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
