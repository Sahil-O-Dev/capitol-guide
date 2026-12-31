package dev.capitolguide.member;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.time.LocalDate;

@Entity
@Table(name = "sponsored_bills")
public class SponsoredBill
{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "member_bioguide_id", nullable = false)
    private Member member;

    private Integer congress;
    private String billType;
    private String billNumber;
    private String title;
    private LocalDate introducedDate;
    private String policyArea;
    private String latestAction;
    private LocalDate latestActionDate;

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

    public Integer getCongress()
    {
        return congress;
    }

    public void setCongress(Integer congress)
    {
        this.congress = congress;
    }

    public String getBillType()
    {
        return billType;
    }

    public void setBillType(String billType)
    {
        this.billType = billType;
    }

    public String getBillNumber()
    {
        return billNumber;
    }

    public void setBillNumber(String billNumber)
    {
        this.billNumber = billNumber;
    }

    public String getTitle()
    {
        return title;
    }

    public void setTitle(String title)
    {
        this.title = title;
    }

    public LocalDate getIntroducedDate()
    {
        return introducedDate;
    }

    public void setIntroducedDate(LocalDate introducedDate)
    {
        this.introducedDate = introducedDate;
    }

    public String getPolicyArea()
    {
        return policyArea;
    }

    public void setPolicyArea(String policyArea)
    {
        this.policyArea = policyArea;
    }

    public String getLatestAction()
    {
        return latestAction;
    }

    public void setLatestAction(String latestAction)
    {
        this.latestAction = latestAction;
    }

    public LocalDate getLatestActionDate()
    {
        return latestActionDate;
    }

    public void setLatestActionDate(LocalDate latestActionDate)
    {
        this.latestActionDate = latestActionDate;
    }
}
