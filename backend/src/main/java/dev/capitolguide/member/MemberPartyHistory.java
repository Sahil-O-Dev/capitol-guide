package dev.capitolguide.member;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "party_history")
public class MemberPartyHistory
{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "member_bioguide_id", nullable = false)
    private Member member;

    private String partyAbbreviation;
    private String partyName;
    private Integer startYear;
    private Integer endYear;

    public Long getId()
    {
        return id;
    }

    public Member getMember()
    {
        return member;
    }

    public void setMember(Member member)
    {
        this.member = member;
    }

    public String getPartyAbbreviation()
    {
        return partyAbbreviation;
    }

    public void setPartyAbbreviation(String partyAbbreviation)
    {
        this.partyAbbreviation = partyAbbreviation;
    }

    public String getPartyName()
    {
        return partyName;
    }

    public void setPartyName(String partyName)
    {
        this.partyName = partyName;
    }

    public Integer getStartYear()
    {
        return startYear;
    }

    public void setStartYear(Integer startYear)
    {
        this.startYear = startYear;
    }

    public Integer getEndYear()
    {
        return endYear;
    }

    public void setEndYear(Integer endYear)
    {
        this.endYear = endYear;
    }
}
